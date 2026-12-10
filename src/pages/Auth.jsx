import { useState } from "react";
import { Link, redirect, useNavigate } from "react-router-dom";
import { ChefHat, ArrowRight } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { authApi } from "../api/endpoints";
import { getErrorMessage } from "../api/client";

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const change = (e) =>
    setForm((current) => ({ ...current, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const user = await login(form);
      toast.success("Welcome back!");
      navigate(user.role === "owner" ? "/owner" : "/  ", { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to continue to your FoodieFreak workspace"
    >
      <form onSubmit={submit} className="space-y-4">
        <label className="block">
          <span className="label">Email address</span>
          <input
            required
            type="email"
            name="email"
            value={form.email}
            onChange={change}
            className="field"
            placeholder="you@example.com"
            autoComplete="email"
          />
        </label>
        <label className="block">
          <span className="label">Password</span>
          <input
            required
            type="password"
            name="password"
            value={form.password}
            onChange={change}
            className="field"
            placeholder="Enter your password"
            autoComplete="current-password"
          />
        </label>
        <div className="text-right">
          <Link
            className="text-sm font-semibold text-orange-600"
            to="/forgot-password"
          >
            Forgot password?
          </Link>
        </div>
        <button
          disabled={busy}
          type="submit"
          className="btn btn-primary w-full"
        >
          {busy ? "Signing in..." : "Sign in"}
          <ArrowRight size={17} />
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">
        New to FoodieFreak?{" "}
        <Link className="font-semibold text-orange-600" to="/register">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}

export function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirm_password: "",
    role: 1,
  });
  const [busy, setBusy] = useState(false);
  const change = (e) =>
    setForm((current) => ({
      ...current,
      [e.target.name]:
        e.target.name === "role" ? Number(e.target.value) : e.target.value,
    }));

  const submit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm_password)
      return toast.error("Passwords do not match");
    setBusy(true);
    try {
      await authApi.register(form);
      toast.success("Account created. Please sign in.");
      navigate("/login");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Join FoodieFreak and make mealtime easier"
    >
      <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
        {[
          ["name", "Full name", "text"],
          ["email", "Email address", "email"],
          ["password", "Password", "password"],
          ["confirm_password", "Confirm password", "password"],
          ["phone", "Phone number", "tel"],
        ].map(([name, label, type]) => (
          <label className="block" key={name}>
            <span className="label">{label}</span>
            <input
              className="field"
              required
              name={name}
              type={type}
              value={form[name]}
              onChange={change}
              autoComplete={name.includes("password") ? "new-password" : name}
            />
          </label>
        ))}
        <label className="block sm:col-span-2">
          <span className="label">Account type</span>
          <select
            className="field"
            name="role"
            value={form.role}
            onChange={change}
          >
            <option value="1">Customer</option>
            <option value="3">
              Canteen owner (if owner registration is enabled)
            </option>
          </select>
        </label>
        <button
          disabled={busy}
          type="submit"
          className="btn btn-primary mt-2 w-full sm:col-span-2"
        >
          {busy ? "Creating..." : "Create account"}
        </button>
      </form>
      <p className="mt-5 text-center text-sm text-slate-500">
        Already registered?{" "}
        <Link className="font-semibold text-orange-600" to="/login">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}

export function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await authApi.forgotPassword(email);
      toast.success(
        "If the account exists, reset instructions have been sent.",
      );
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <AuthShell
      title="Reset your password"
      subtitle="Enter your account email to request a reset link"
    >
      <form onSubmit={submit} className="space-y-4">
        <input
          className="field"
          type="email"
          required
          placeholder="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button
          type="submit"
          className="btn btn-primary w-full"
          disabled={busy}
        >
          {busy ? "Sending..." : "Send reset instructions"}
        </button>
      </form>
      <p className="mt-5 text-center text-sm">
        <Link to="/login" className="font-semibold text-orange-600">
          Back to sign in
        </Link>
      </p>
    </AuthShell>
  );
}

function AuthShell({ title, subtitle, children }) {
  return (
    <div className="auth-bg">
      <div className="auth-card">
        <div className="mb-7 flex items-center gap-3">
          <div className="brand-mark">
            <ChefHat />
          </div>
          <div className="text-xl font-extrabold">FoodieFreak</div>
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
        <p className="mb-7 mt-2 text-sm text-slate-500">{subtitle}</p>
        {children}
      </div>
      <div className="absolute bottom-6 text-xs text-slate-400">
        © {new Date().getFullYear()} FoodieFreak
      </div>
    </div>
  );
}
