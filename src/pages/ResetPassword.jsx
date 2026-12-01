import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../api";

function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!token) {
      setError("Your password reset link is invalid or incomplete.");
      return;
    }

    if (password.length < 8) {
      setError("Your password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const { data } = await api.post("/auth/reset-password", {
        token,
        password,
      });

      setMessage(data.message);
      setSuccess(true);
      setPassword("");
      setConfirmPassword("");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to reset your password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">

      {/* LEFT SIDE - BRANDING */}
      <section className="login-showcase">

        <Link to="/landing" className="login-brand">
          <span className="login-brand-icon">✚</span>
          <span>Health <strong>Buddy</strong></span>
        </Link>

        <div className="showcase-content">

          <span className="showcase-label">
            ACCOUNT SECURITY
          </span>

          <h1>
            A fresh start,
            <span> a safer account.</span>
          </h1>

          <p>
            Create a new password to protect your
            personal health information and regain
            access to your Health Buddy account.
          </p>

          <div className="showcase-visual">
            <div className="showcase-circle">
              <div className="showcase-cross">✚</div>
              <div className="showcase-pulse"></div>
            </div>

            <div className="showcase-floating-card">
              <span>🔐</span>
              <div>
                <strong>Secure your account</strong>
                <small>Your security comes first</small>
              </div>
            </div>
          </div>

        </div>

        <div className="showcase-footer">
          <span>© 2026 Health Buddy</span>
          <span>Care starts with awareness.</span>
        </div>

      </section>

      {/* RIGHT SIDE - RESET PASSWORD */}
      <section className="login-form-section">

        <div className="login-form-container">

          <div className="mobile-login-brand">
            <span className="login-brand-icon">✚</span>
            Health <strong>Buddy</strong>
          </div>

          <div className="login-heading">

            <span className="welcome-label">
              PASSWORD RECOVERY
            </span>

            <h2>
              {success ? "Password updated!" : "Create a new password"}
            </h2>

            <p>
              {success
                ? "Your password has been successfully changed. You can now sign in."
                : "Choose a strong password that you haven't used before."}
            </p>

          </div>

          {error && (
            <div className="login-error" role="alert">
              <span>!</span>
              {error}
            </div>
          )}

          {message && (
            <div className="login-verification" role="status">
              <p>{message}</p>
            </div>
          )}

          {!success && (

            <form onSubmit={handleSubmit} className="login-form">

              <div className="form-group">

                <label htmlFor="password">
                  New password
                </label>

                <div className="input-wrapper">

                  <span className="input-icon">♙</span>

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your new password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    minLength={8}
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>

                </div>

              </div>

              <div className="form-group">

                <label htmlFor="confirmPassword">
                  Confirm new password
                </label>

                <div className="input-wrapper">

                  <span className="input-icon">♙</span>

                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm your new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                  >
                    {showConfirmPassword ? "Hide" : "Show"}
                  </button>

                </div>

              </div>

              <p className="welcome-label">
                Use at least 8 characters.
              </p>

              <button
                type="submit"
                className="login-submit"
                disabled={loading || !token}
              >
                {loading ? (
                  <>
                    <span className="login-spinner"></span>
                    Updating password...
                  </>
                ) : (
                  <>
                    Reset my password
                    <span>→</span>
                  </>
                )}
              </button>

            </form>

          )}

          <div className="login-divider">
            <span>HEALTH BUDDY SECURITY</span>
          </div>

          <p className="signup-prompt">
            <Link to="/login">← Back to sign in</Link>
          </p>

          <div className="login-security">
            <span>🔒</span>
            Your account information is protected.
          </div>

        </div>

      </section>

    </div>
  );
}

export default ResetPassword;