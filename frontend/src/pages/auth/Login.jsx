import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import { homePathFor } from "../../utils/roles";
import AuthLayout from "../../components/auth/AuthLayout";
import "./auth.css";

export default function Login() {
  const { user, login, logout } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Already signed in (or just signed in): go straight to the role's dashboard.
  const home = user && homePathFor(user.role);
  if (home) return <Navigate to={home} replace />;

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (loading) return;

    setError("");
    setLoading(true);
    try {
      const signedIn = await login(form.email.trim(), form.password);
      if (!homePathFor(signedIn?.role)) {
        logout();
        setError(
          "This account has no role assigned. Contact your administrator.",
        );
      }
    } catch (err) {
      setError(
        err.message ||
          "We couldn't sign you in. Check your details and try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to see your classes and grades."
      footer={
        <>
          New to GradeLens? <Link to="/register">Create an account</Link>
        </>
      }
    >
      <form className="form" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="name@school.edu"
            value={form.email}
            onChange={handleChange}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "login-error" : undefined}
            required
            autoFocus
          />
        </div>

                  <div className="field">
          <label htmlFor="password">Password</label>
          <div className="input-wrap">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={form.password}
              onChange={handleChange}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "login-error" : undefined}
              required
            />
            <button
              type="button"
              className="input-toggle"
              onClick={() => setShowPassword((s) => !s)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          <div className="auth-forgot-row">
            <Link className="auth-link" to="/forgot-password">
              Forgot password?
            </Link>
          </div>
        </div>

        {error && (
          <div id="login-error" className="form-error" role="alert">
            {error}
          </div>
        )}

        <button className="btn" type="submit" disabled={loading}>
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </AuthLayout>
  );
}
