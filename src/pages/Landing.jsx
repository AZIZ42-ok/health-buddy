import { Link } from "react-router-dom";

function Landing() {
  return (
    <div className="landing">
      <header className="landing-nav">
        <span className="landing-logo">Health Buddy</span>

        <nav>
          <Link to="/login" className="nav-link">
            Log in
          </Link>

          <Link to="/signup" className="nav-btn">
            Sign up
          </Link>
        </nav>
      </header>

      <section className="landing-hero">
        <h1>Your health information companion</h1>

        <p>
          Describe what you are experiencing to get general health information,
          practical self-care guidance, and signs that may need urgent care.
        </p>

        <Link to="/dashboard" className="hero-btn">
          Get health guidance →
        </Link>
      </section>

      <section className="landing-features">
        <div className="feature">
          <h3>Describe symptoms</h3>
          <p>Enter what you or someone you care for is feeling.</p>
        </div>

        <div className="feature">
          <h3>Get guidance</h3>
          <p>
            Explore general information and practical steps for common concerns.
          </p>
        </div>

        <div className="feature">
          <h3>Urgent warning signs</h3>
          <p>
            Learn when symptoms may need urgent professional attention.
          </p>
        </div>
      </section>

      <footer className="landing-footer">
        Health Buddy does not diagnose or replace a healthcare professional.
        In an emergency, contact local emergency services immediately.
      </footer>
    </div>
  );
}

export default Landing;