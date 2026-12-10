import axios from "axios";

const baseURL = (import.meta.env.VITE_API_BASE_URL || "https://foodiefreak.onrender.com").replace(/\/$/, "");
export const api = axios.create({ baseURL, timeout: 25000, headers: {} });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("ff_access_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let refreshing = false;
let pending = [];
const settlePending = (error, token = null) => {
  pending.forEach(({ resolve, reject }) => error ? reject(error) : resolve(token));
  pending = [];
};

api.interceptors.response.use(
  response => response,
  async error => {
    const original = error.config;
    if (error.response?.status !== 401 || !original || original._retry || original.url?.includes("/auth/refresh")) {
      return Promise.reject(error);
    }
    const refreshToken = localStorage.getItem("ff_refresh_token");
    if (!refreshToken) return Promise.reject(error);
    if (refreshing) {
      return new Promise((resolve, reject) => pending.push({ resolve, reject }))
        .then(token => { original.headers.Authorization = `Bearer ${token}`; return api(original); });
    }
    original._retry = true;
    refreshing = true;
    try {
      const { data } = await axios.post(`${baseURL}/auth/refresh`, { refresh_token: refreshToken });
      const access = data.access_token || data.accessToken || data.tokens?.access_token;
      const refresh = data.refresh_token || data.refreshToken || data.tokens?.refresh_token || refreshToken;
      if (!access) throw new Error("Refresh endpoint did not return an access token.");
      localStorage.setItem("ff_access_token", access);
      localStorage.setItem("ff_refresh_token", refresh);
      settlePending(null, access);
      original.headers.Authorization = `Bearer ${access}`;
      return api(original);
    } catch (refreshError) {
      settlePending(refreshError);
      localStorage.removeItem("ff_access_token");
      localStorage.removeItem("ff_refresh_token");
      localStorage.removeItem("ff_user");
      window.location.assign("/login");
      return Promise.reject(refreshError);
    } finally { refreshing = false; }
  }
);

export const getErrorMessage = (error) => {
  const detail = error?.response?.data?.detail;
  if (Array.isArray(detail)) return detail.map(x => x.msg).join(", ");
  if (typeof detail === "string") return detail;
  return error?.response?.data?.message || error?.message || "Something went wrong. Please try again.";
};