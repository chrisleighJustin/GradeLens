import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { forgotPasswordRequest } from "../../api/auth";
import AuthLayout from "../../components/auth/AuthLayout";
import "./auth.css";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (loading) return;

    setError("");
    setResult(null);
    setLoading(true);
    try {
      const data = await forgotPasswordRequest(email.trim());
      setResult(data);
    } catch (err) {
      setError(
        err.message || "Could not generate a reset code. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Forgot password"
      subtitle="Enter your account email to get a 6-digit reset code."
      footer={
        <>
          Remembered your password? <Link to="/login">Sign in</Link>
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
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError("");
            }}
            aria-invalid={Boolean(error)}
            required
            autoFocus
          />
        </div>

        {error && (
          <div className="form-error" role="alert">
            {error}
          </div>
        )}

        {result && (
          <div className="form-success" role="status">
            Demo reset code (expires in {result.expiresInMinutes} minutes):
            <span className="reset-code-value">{result.resetCode}</span>
          </div>
        )}

        {result ? (
          <button
            className="btn"
            type="button"
            onClick={() =>
              navigate("/reset-password", {
                state: { email: email.trim(), resetCode: result.resetCode },
              })
            }
          >
            Continue to reset password
          </button>
        ) : (
          <button className="btn" type="submit" disabled={loading}>
            {loading ? "Generating code…" : "Send reset code"}
          </button>
        )}
      </form>
    </AuthLayout>
  );
}