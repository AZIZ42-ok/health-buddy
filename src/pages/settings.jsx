import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import QRCode from "qrcode";
import api from "../api";
import { getAuthItem } from "../auth";
import "../index.css";
import "./TwoFactor.css";

function Settings() {
  const navigate = useNavigate();
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [twoFactorSetup, setTwoFactorSetup] = useState(null);
  const [twoFactorCode, setTwoFactorCode] = useState("");
  const [twoFactorMessage, setTwoFactorMessage] = useState("");
  const [twoFactorError, setTwoFactorError] = useState("");
  const [twoFactorLoading, setTwoFactorLoading] = useState(false);
  const [profile, setProfile] = useState({
    name: "Healthy Buddy User",
    email: "user@example.com",
  });

  const [settings, setSettings] = useState({
    notifications: true,
    healthAlerts: true,
    emailUpdates: false,
    darkMode: false,
    shareData: false,
  });

  const [language, setLanguage] = useState("English");
  const [saved, setSaved] = useState(false);

  const twoFactorRequest = (method, path, data) =>
    api.request({
      method,
      url: path,
      data,
      headers: { Authorization: `Bearer ${getAuthItem("token")}` },
    });

  useEffect(() => {
    let active = true;
    twoFactorRequest("get", "/auth/2fa/status")
      .then(({ data }) => {
        if (active) setTwoFactorEnabled(data.enabled);
      })
      .catch((error) => {
        if (active) setTwoFactorError(
          error.response?.data?.message || "Unable to load two-factor settings."
        );
      });
    return () => {
      active = false;
    };
  }, []);

  const startTwoFactorSetup = async () => {
    setTwoFactorLoading(true);
    setTwoFactorError("");
    setTwoFactorMessage("");
    try {
      const { data } = await twoFactorRequest("post", "/auth/2fa/setup");
      const qrCode = await QRCode.toDataURL(data.otpauthUrl, {
        errorCorrectionLevel: "M",
        margin: 2,
        width: 220,
      });
      setTwoFactorSetup({ secret: data.secret, qrCode });
    } catch (error) {
      setTwoFactorError(
        error.response?.data?.message || "Unable to start two-factor setup."
      );
    } finally {
      setTwoFactorLoading(false);
    }
  };

  const submitTwoFactorCode = async (event) => {
    event.preventDefault();
    if (!/^\d{6}$/.test(twoFactorCode)) {
      setTwoFactorError("Enter the 6-digit code from your authenticator app.");
      return;
    }

    setTwoFactorLoading(true);
    setTwoFactorError("");
    setTwoFactorMessage("");
    try {
      const endpoint = twoFactorEnabled ? "/auth/2fa/disable" : "/auth/2fa/enable";
      await twoFactorRequest("post", endpoint, { code: twoFactorCode });
      setTwoFactorEnabled(!twoFactorEnabled);
      setTwoFactorSetup(null);
      setTwoFactorCode("");
      setTwoFactorMessage(
        twoFactorEnabled
          ? "Two-factor authentication has been turned off."
          : "Two-factor authentication is enabled."
      );
    } catch (error) {
      setTwoFactorError(
        error.response?.data?.message || "Unable to update two-factor settings."
      );
    } finally {
      setTwoFactorLoading(false);
    }
  };

  const toggleSetting = (key) => {
    setSettings((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
    setSaved(false);
  };

  const handleProfileChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });
    setSaved(false);
  };

  const saveSettings = () => {
    // Save locally for this frontend demonstration.
    localStorage.setItem(
      "healthyBuddySettings",
      JSON.stringify({ profile, settings, language })
    );

    setSaved(true);
  };

  return (
    <div className="hb-page">
      <button type="button" onClick={() => navigate(-1)} className="hb-return-link">
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d="M12.5 4.5 7 10l5.5 5.5M7.5 10H17" />
        </svg>
        Back to previous page
      </button>
      <div className="hb-header">
        <div>
          <h1>Settings</h1>
          <p>Manage your account and application preferences.</p>
        </div>
        <div className="hb-header-icon">⚙️</div>
      </div>

      {/* PROFILE */}
      <section className="hb-settings-card">
        <div className="hb-settings-heading">
          <span>👤</span>
          <div>
            <h2>Profile Information</h2>
            <p>Manage your personal account details.</p>
          </div>
        </div>

        <div className="hb-input-group">
          <label>Full Name</label>
          <input
            type="text"
            name="name"
            value={profile.name}
            onChange={handleProfileChange}
            placeholder="Enter your name"
          />
        </div>

        <div className="hb-input-group">
          <label>Email Address</label>
          <input
            type="email"
            name="email"
            value={profile.email}
            onChange={handleProfileChange}
            placeholder="Enter your email"
          />
        </div>
      </section>

      {/* NOTIFICATIONS */}
      <section className="hb-settings-card">
        <div className="hb-settings-heading">
          <span>🔔</span>
          <div>
            <h2>Notifications</h2>
            <p>Control the notifications you receive.</p>
          </div>
        </div>

        <SettingToggle
          title="Push Notifications"
          description="Receive application notifications."
          checked={settings.notifications}
          onChange={() => toggleSetting("notifications")}
        />

        <SettingToggle
          title="Health Alerts"
          description="Receive important health-related alerts."
          checked={settings.healthAlerts}
          onChange={() => toggleSetting("healthAlerts")}
        />

        <SettingToggle
          title="Email Updates"
          description="Receive updates through your email."
          checked={settings.emailUpdates}
          onChange={() => toggleSetting("emailUpdates")}
        />
      </section>

      {/* APPEARANCE */}
      <section className="hb-settings-card">
        <div className="hb-settings-heading">
          <span>🎨</span>
          <div>
            <h2>Appearance</h2>
            <p>Customize how Healthy Buddy looks.</p>
          </div>
        </div>

        <SettingToggle
          title="Dark Mode"
          description="Enable a darker application appearance."
          checked={settings.darkMode}
          onChange={() => toggleSetting("darkMode")}
        />

        <div className="hb-input-group">
          <label>Preferred Language</label>
          <select
            value={language}
            onChange={(e) => {
              setLanguage(e.target.value);
              setSaved(false);
            }}
          >
            <option value="English">English</option>
            <option value="French">French</option>
          </select>
        </div>
      </section>

      {/* PRIVACY */}
      <section className="hb-settings-card">
        <div className="hb-settings-heading">
          <span>🔒</span>
          <div>
            <h2>Privacy & Security</h2>
            <p>Manage your personal information.</p>
          </div>
        </div>

        <SettingToggle
          title="Data Sharing"
          description="Allow optional sharing of your data."
          checked={settings.shareData}
          onChange={() => toggleSetting("shareData")}
        />

        <div className="hb-security-note">
          🔐 Your health information should be handled
          securely and only according to your privacy settings
          and the application's privacy policy.
        </div>
      </section>

      <section className="hb-settings-card hb-two-factor-card">
        <div className="hb-settings-heading">
          <span aria-hidden="true">🔐</span>
          <div>
            <h2>Two-factor authentication</h2>
            <p>
              {twoFactorEnabled
                ? "Your account requires an authenticator code when signing in."
                : "Add a second sign-in step with Google Authenticator or another TOTP app."}
            </p>
          </div>
        </div>

        {twoFactorError && <p className="hb-two-factor-error" role="alert">{twoFactorError}</p>}
        {twoFactorMessage && <p className="hb-two-factor-success" role="status">{twoFactorMessage}</p>}

        {!twoFactorEnabled && !twoFactorSetup && (
          <button
            type="button"
            className="hb-two-factor-button"
            onClick={startTwoFactorSetup}
            disabled={twoFactorLoading}
          >
            {twoFactorLoading ? "Preparing setup..." : "Set up authenticator"}
          </button>
        )}

        {twoFactorSetup && !twoFactorEnabled && (
          <div className="hb-two-factor-setup">
            <ol>
              <li>Open Google Authenticator (or another authenticator app).</li>
              <li>Add an account and scan this QR code.</li>
            </ol>
            <img src={twoFactorSetup.qrCode} alt="Authenticator setup QR code" />
            <p className="hb-two-factor-manual">
              Can&apos;t scan it? Enter this setup key manually:
            </p>
            <code>{twoFactorSetup.secret}</code>
            <form onSubmit={submitTwoFactorCode}>
              <label htmlFor="two-factor-setup-code">
                Enter the 6-digit code shown in your app
              </label>
              <input
                id="two-factor-setup-code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                value={twoFactorCode}
                onChange={(event) => setTwoFactorCode(
                  event.target.value.replace(/\D/g, "").slice(0, 6)
                )}
                required
              />
              <button className="hb-two-factor-button" disabled={twoFactorLoading}>
                {twoFactorLoading ? "Verifying..." : "Verify and enable"}
              </button>
            </form>
          </div>
        )}

        {twoFactorEnabled && (
          <form className="hb-two-factor-disable" onSubmit={submitTwoFactorCode}>
            <label htmlFor="two-factor-disable-code">
              Enter a current authenticator code to turn 2FA off
            </label>
            <input
              id="two-factor-disable-code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              value={twoFactorCode}
              onChange={(event) => setTwoFactorCode(
                event.target.value.replace(/\D/g, "").slice(0, 6)
              )}
              required
            />
            <button className="hb-two-factor-button" disabled={twoFactorLoading}>
              {twoFactorLoading ? "Verifying..." : "Turn off two-factor authentication"}
            </button>
          </form>
        )}
      </section>

      {/* SAVE BUTTON */}
      <div className="hb-save-area">
        {saved && (
          <span className="hb-success">
            ✓ Settings saved successfully!
          </span>
        )}

        <button className="hb-save-button" onClick={saveSettings}>
          Save Changes
        </button>
      </div>
    </div>
  );
}

function SettingToggle({ title, description, checked, onChange }) {
  return (
    <div className="hb-toggle-row">
      <div>
        <h4>{title}</h4>
        <p>{description}</p>
      </div>

      <label className="hb-switch">
        <input
          type="checkbox"
          checked={checked}
          onChange={onChange}
        />
        <span className="hb-slider"></span>
      </label>
    </div>
  );
}

export default Settings;