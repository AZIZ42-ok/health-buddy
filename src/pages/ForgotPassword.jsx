import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");
    setLoading(true);

    try {
      const { data } = await api.post("/auth/forgot-password", {
        email: email.trim().toLowerCase(),
      });

      setMessage(data.message);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to process your request. Please try again."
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
            YOUR SECURITY MATTERS
          </span>

          <h1>
            Your account,
            <span> always within reach.</span>
          </h1>

          <p>
            Forgot your password? Don't worry.
            We'll help you securely regain access
            to your Health Buddy account.
          </p>

          <div className="showcase-visual">
            <div className="showcase-circle">
              <div className="showcase-cross">✚</div>
              <div className="showcase-pulse"></div>
            </div>

            <div className="showcase-floating-card">
              <span>🔒</span>
              <div>
                <strong>Your privacy is protected</strong>
                <small>Secure account recovery</small>
              </div>
            </div>
          </div>
        </div>

        <div className="showcase-footer">
          <span>© 2026 Health Buddy</span>
          <span>Care starts with awareness.</span>
        </div>

      </section>

      {/* RIGHT SIDE - PASSWORD RECOVERY */}
      <section className="login-form-section">

        <div className="login-form-container">

          <div className="mobile-login-brand">
            <span className="login-brand-icon">✚</span>
            Health <strong>Buddy</strong>
          </div>

          <div className="login-heading">
            <span className="welcome-label">
              ACCOUNT RECOVERY
            </span>

            <h2>Forgot your password?</h2>

            <p>
              Enter the email address associated with your
              account. We'll send you a secure link to reset
              your password.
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

          <form onSubmit={handleSubmit} className="login-form">

            <div className="form-group">
              <label htmlFor="email">Email address</label>

              <div className="input-wrapper">
                <span className="input-icon">✉</span>

                <input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError("");
                    setMessage("");
                  }}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="login-spinner"></span>
                  Sending reset link...
                </>
              ) : (
                <>
                  Send password reset link
                  <span>→</span>
                </>
              )}
            </button>

          </form>

          <div className="login-divider">
            <span>REMEMBERED YOUR PASSWORD?</span>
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

export default ForgotPassword;