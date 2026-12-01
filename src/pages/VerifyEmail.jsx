import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../api";

function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const [message, setMessage] = useState("");
  const [verified, setVerified] = useState(false);
  const [loading, setLoading] = useState(false);
  const token = searchParams.get("token");

const handleVerify = async () => {
  console.log("Verify button clicked");
  console.log("Verification token:", token);

  if (!token) {
    setMessage("Verification token is missing.");
    return;
  }

  setLoading(true);
  setMessage("");

  try {
    const { data } = await api.post("/auth/verify-email", { token });

    console.log("Verification response:", data);

    setVerified(true);
    setMessage(data.message);
  } catch (err) {
    console.error("Verification error:", err);

    setMessage(
      err.response?.data?.message ||
      err.message ||
      "Unable to verify your email."
    );
  } finally {
    setLoading(false);
  }
};

  return (
    <main className="signup-page">
      <section className="signup-form-section verify-email-section">
        <div className="signup-form-container">
          <div className="signup-heading">
            <span className="signup-welcome">HEALTH BUDDY</span>
            <h2>{verified ? "Email verified" : "Verify your email"}</h2>
            <p>{message || "Confirm that you own this email address to activate your account."}</p>
          </div>
          {!verified && (
            <button
              type="button"
              className="signup-submit"
              onClick={handleVerify}
              disabled={loading || !token}
            >
              {loading ? "Verifying..." : "Verify email"}
            </button>
          )}
          {verified && <Link to="/login">Go to sign in</Link>}
          {!token && !verified && (
            <p className="signup-error" role="alert">
              This verification link is missing its token. Request a new email from the sign-up page.
            </p>
          )}
        </div>
      </section>
    </main>
  );
}

export default VerifyEmail;
