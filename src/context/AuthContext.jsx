import { createContext, useContext, useMemo, useState } from "react";
import { authApi } from "../api/endpoints";

const AuthContext = createContext(null);
const unwrap = (value) =>
  value?.data?.data ?? value?.data?.result ?? value?.data ?? value;

function normalizeUser(raw) {
  if (!raw || typeof raw !== "object") return null;

  const user = raw.user || raw.profile || raw.current_user || raw;

  // Support both single-role and multiple-role API responses
  const roles = Array.isArray(user.roles) ? user.roles : [];

  const roleValue =
    user.role_id ??
    user.role?.id ??
    user.role ??
    roles[0]?.id ??
    raw.role_id ??
    raw.role;

  const roleName = typeof user.role === "string" ? user.role : roles[0]?.name;

  let role = null;
  const normalizedName = String(roleName || "")
    .toLowerCase()
    .trim();

  if (Number(roleValue) === 1 || normalizedName.includes("customer")) {
    role = "customer";
  } else if (
    Number(roleValue) === 3 ||
    normalizedName.includes("owner") ||
    normalizedName.includes("canteen")
  ) {
    role = "owner";
  }

  if (!role) return null;

  return {
    ...user,
    role,
    role_id: Number(roleValue) || user.role_id,
  };
}

export function AuthProvider({ children }) {
  const [user, setUserState] = useState(() => {
    try {
      return normalizeUser(
        JSON.parse(localStorage.getItem("ff_user") || "null"),
      );
    } catch {
      return null;
    }
  });

  const setUser = (next) => {
    setUserState(next);
    if (next) localStorage.setItem("ff_user", JSON.stringify(next));
    else localStorage.removeItem("ff_user");
  };

  const login = async (credentials) => {
    const response = await authApi.login(credentials);
    const data = unwrap(response) || {};
    const access =
      data.access_token ||
      data.accessToken ||
      data.token ||
      data.tokens?.access_token;
    const refresh =
      data.refresh_token || data.refreshToken || data.tokens?.refresh_token;
    if (access) localStorage.setItem("ff_access_token", access);
    if (refresh) localStorage.setItem("ff_refresh_token", refresh);

    let current = normalizeUser(data);
    // Token-only login responses must be followed by /auth/me to determine the role.
    if (!current && access) {
      const me = unwrap(await authApi.me());
      current = normalizeUser(me);
    }
    if (!current) {
      ["ff_access_token", "ff_refresh_token", "ff_user"].forEach((k) =>
        localStorage.removeItem(k),
      );
      throw new Error(
        "Login succeeded but the backend did not return a recognized customer (role 1) or owner (role 3) profile. Check GET /auth/me.",
      );
    }
    setUser(current);
    return current;
  };

  const logout = async () => {
    const refresh = localStorage.getItem("ff_refresh_token");
    try {
      if (refresh) await authApi.logout(refresh);
    } catch {
      /* always clear local session */
    }
    ["ff_access_token", "ff_refresh_token", "ff_user"].forEach((k) =>
      localStorage.removeItem(k),
    );
    setUserState(null);
  };

  const value = useMemo(() => ({ user, setUser, login, logout }), [user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
