import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { resetPasswordRequest } from "../../api/auth";
import AuthLayout from "../../components/auth/AuthLayout";
import "./auth.css";

export default function ResetPassword() {
  const location = useLocation();
  const navigate = useNavigate();
  const demoCode = location.state?.resetCode || "";

  const [form, setForm] = useState({
    email: location.state?.email || "",
    code: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (loading) return;

    if (form.newPassword.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setError("");
    setLoading(true);
    try {
      await resetPasswordRequest({
        email: form.email.trim(),
        code: form.code.trim(),
        newPassword: form.newPassword,
      });
      setDone(true);
    } catch (err) {
      setError(
        err.message || "Could not reset password. Check your code and try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Reset password"
      subtitle="Enter your 6-digit code and choose a new password."
      footer={
        <>
          Need a new code? <Link to="/forgot-password">Request one</Link>
        </>
      }
    >
      {done ? (
        <div className="form">
          <div className="form-success" role="status">
            Your password has been updated. You can now sign in with your new
            password.
          </div>
          <button
            className="btn"
            type="button"
            onClick={() => navigate("/login")}
          >
            Back to sign in
          </button>
        </div>
      ) : (
        <form className="form" onSubmit={handleSubmit}>
          {demoCode && (
            <div className="form-success" role="status">
              Demo reset code: <strong>{demoCode}</strong>
            </div>
          )}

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
              required
            />
          </div>

          <div className="field">
            <label htmlFor="code">6-digit reset code</label>
            <input
              id="code"
              name="code"
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="123456"
              value={form.code}
              onChange={handleChange}
              required
              autoFocus
            />
          </div>

          <div className="field">
            <label htmlFor="newPassword">New password</label>
            <div className="input-wrap">
              <input
                id="newPassword"
                name="newPassword"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="At least 8 characters"
                value={form.newPassword}
                onChange={handleChange}
                minLength={8}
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
          </div>

          <div className="field">
            <label htmlFor="confirmPassword">Confirm new password</label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={form.confirmPassword}
              onChange={handleChange}
              minLength={8}
              required
            />
          </div>

          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}

          <button className="btn" type="submit" disabled={loading}>
            {loading ? "Resetting…" : "Reset password"}
          </button>
        </form>
      )}
    </AuthLayout>
  );
}