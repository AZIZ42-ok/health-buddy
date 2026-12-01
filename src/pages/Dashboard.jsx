import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { clearAuth, getAuthItem } from "../auth";
import "./Dashboard.css";

function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const token = getAuthItem("token");
  const name = getAuthItem("name")?.trim();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  const firstName = name?.split(/\s+/)[0] || "there";
  const initials = name
    ? name
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase()
    : "HB";
  const patientType = location.state?.patientType;
  const patientDescription =
    patientType === "someone_else"
      ? "You're looking for support for someone you care about."
      : patientType === "self"
        ? "You're looking for support for yourself."
        : "A little guidance can help you take the next step with confidence.";
  const today = new Intl.DateTimeFormat("en", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date());

  const handleLogout = () => {
    clearAuth();
    navigate("/login", { replace: true });
  };

  return (
    <div className="hb-dashboard">
      <header className="hb-dashboard-header">
        <Link to="/landing" className="hb-dashboard-brand">
          <span className="hb-dashboard-brand-mark" aria-hidden="true">✚</span>
          <span>Health <strong>Buddy</strong></span>
        </Link>

        <nav className="hb-dashboard-nav" aria-label="Main navigation">
          <Link to="/dashboard" className="is-current" aria-current="page">
            Overview
          </Link>
          <Link to="/about">About</Link>
          <Link to="/settings">Settings</Link>
        </nav>

        <div className="hb-dashboard-account">
          <span className="hb-dashboard-avatar" aria-hidden="true">{initials}</span>
          <span className="hb-dashboard-account-name">{name || "My account"}</span>
          <button type="button" onClick={handleLogout} className="hb-logout-button">
            Log out
          </button>
        </div>
      </header>

      <main className="hb-dashboard-main">
        <section className="hb-dashboard-welcome" aria-labelledby="dashboard-title">
          <div>
            <p className="hb-dashboard-eyebrow">YOUR PERSONAL HEALTH SPACE</p>
            <h1 id="dashboard-title">Good to see you, {firstName}</h1>
            <p className="hb-dashboard-subtitle">
              {patientDescription}
            </p>
          </div>
          <p className="hb-dashboard-date">{today}</p>
        </section>

        <section className="hb-dashboard-hero">
          <div className="hb-dashboard-hero-copy">
            <span className="hb-dashboard-hero-label">
              YOUR HEALTH, YOUR PRIORITY
            </span>
            <h2>Make a more informed next step.</h2>
            <p>
              Tell us who you&apos;re seeking support for and explore the
              guidance available in Health Buddy.
            </p>
            <Link to="/portal" className="hb-dashboard-primary-link">
              Explore health support <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="hb-dashboard-hero-art" aria-hidden="true">
            <div className="hb-dashboard-art-ring">
              <span>✚</span>
            </div>
            <span className="hb-dashboard-art-heart">♡</span>
            <span className="hb-dashboard-art-sparkle">✦</span>
          </div>
        </section>

        <section className="hb-dashboard-tools" aria-labelledby="tools-title">
          <div className="hb-dashboard-section-heading">
            <div>
              <p className="hb-dashboard-eyebrow">GET STARTED</p>
              <h2 id="tools-title">Your health tools</h2>
            </div>
            <p>Choose where you&apos;d like to go next.</p>
          </div>

          <div className="hb-dashboard-tool-grid">
            <Link to="/portal" className="hb-dashboard-tool-card hb-tool-green">
              <span className="hb-dashboard-tool-icon" aria-hidden="true">♡</span>
              <span className="hb-dashboard-tool-kicker">PERSONAL GUIDANCE</span>
              <h3>Explore health support</h3>
              <p>Choose who you&apos;re looking for information and support for.</p>
              <span className="hb-dashboard-tool-action">
                Get started <span aria-hidden="true">→</span>
              </span>
            </Link>

            <Link to="/settings" className="hb-dashboard-tool-card hb-tool-blue">
              <span className="hb-dashboard-tool-icon" aria-hidden="true">⚙</span>
              <span className="hb-dashboard-tool-kicker">MAKE IT YOURS</span>
              <h3>Account settings</h3>
              <p>Manage your profile and choose your app preferences.</p>
              <span className="hb-dashboard-tool-action">
                Manage settings <span aria-hidden="true">→</span>
              </span>
            </Link>

            <Link to="/about" className="hb-dashboard-tool-card hb-tool-peach">
              <span className="hb-dashboard-tool-icon" aria-hidden="true">✚</span>
              <span className="hb-dashboard-tool-kicker">ABOUT HEALTH BUDDY</span>
              <h3>Know your companion</h3>
              <p>Learn what Health Buddy can do and how to use it responsibly.</p>
              <span className="hb-dashboard-tool-action">
                Learn more <span aria-hidden="true">→</span>
              </span>
            </Link>
          </div>
        </section>

        <aside className="hb-dashboard-safety">
          <span className="hb-dashboard-safety-icon" aria-hidden="true">i</span>
          <p>
            <strong>Your wellbeing comes first.</strong> Health Buddy shares
            general health information, not a medical diagnosis. For severe or
            urgent symptoms, contact a medical professional or your local
            emergency services.
          </p>
        </aside>
      </main>
    </div>
  );
}

export default Dashboard;
