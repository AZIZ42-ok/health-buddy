import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import QRCode from "qrcode";
import {
  ArrowLeft,
  UserRound,
  ShieldCheck,
  Languages,
  HeartPulse,
  LockKeyhole,
    Globe,
  CheckCircle2,
  AlertCircle,
  Info,
  Moon,
  Sun,
} from "lucide-react";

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

  const [profile] = useState({
    name: getAuthItem("name") || "Health Buddy User",
    email: getAuthItem("email") || "Email unavailable",
  });

  const [language, setLanguage] = useState(() => {
    try {
      return (
        JSON.parse(localStorage.getItem("healthyBuddySettings"))?.language ||
        "English"
      );
    } catch {
      return "English";
    }
  });

  const [languageSaved, setLanguageSaved] = useState(false);

  const [country, setCountry] = useState(() => {
  try {
    return (
      JSON.parse(localStorage.getItem("healthyBuddySettings"))?.country ||
      "Cameroon"
    );
  } catch {
    return "Cameroon";
  }
});

const [countrySaved, setCountrySaved] = useState(false);

  // Appearance preference
  const [theme, setTheme] = useState(() =>
    localStorage.getItem("healthyBuddyTheme") === "dark"
      ? "dark"
      : "light"
  );

  const changeTheme = (selectedTheme) => {
    setTheme(selectedTheme);

    localStorage.setItem("healthyBuddyTheme", selectedTheme);

    document.documentElement.setAttribute(
      "data-theme",
      selectedTheme
    );
  };

  const twoFactorRequest = (method, path, data) =>
    api.request({
      method,
      url: path,
      data,
      headers: {
        Authorization: `Bearer ${getAuthItem("token")}`,
      },
    });

  useEffect(() => {
    let active = true;

    twoFactorRequest("get", "/auth/2fa/status")
      .then(({ data }) => {
        if (active) setTwoFactorEnabled(data.enabled);
      })
      .catch((error) => {
        if (active) {
          setTwoFactorError(
            error.response?.data?.message ||
              "Unable to load two-factor authentication settings."
          );
        }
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
      const { data } = await twoFactorRequest(
        "post",
        "/auth/2fa/setup"
      );

      const qrCode = await QRCode.toDataURL(data.otpauthUrl, {
        errorCorrectionLevel: "M",
        margin: 2,
        width: 220,
      });

      setTwoFactorSetup({
        secret: data.secret,
        qrCode,
      });
    } catch (error) {
      setTwoFactorError(
        error.response?.data?.message ||
          "Unable to start two-factor setup."
      );
    } finally {
      setTwoFactorLoading(false);
    }
  };

  const submitTwoFactorCode = async (event) => {
    event.preventDefault();

    if (!/^\d{6}$/.test(twoFactorCode)) {
      setTwoFactorError(
        "Enter the 6-digit code from your authenticator app."
      );
      return;
    }

    setTwoFactorLoading(true);
    setTwoFactorError("");
    setTwoFactorMessage("");

    try {
      const endpoint = twoFactorEnabled
        ? "/auth/2fa/disable"
        : "/auth/2fa/enable";

      await twoFactorRequest("post", endpoint, {
        code: twoFactorCode,
      });

      setTwoFactorEnabled(!twoFactorEnabled);
      setTwoFactorSetup(null);
      setTwoFactorCode("");

      setTwoFactorMessage(
        twoFactorEnabled
          ? "Two-factor authentication has been turned off."
          : "Two-factor authentication is now enabled."
      );
    } catch (error) {
      setTwoFactorError(
        error.response?.data?.message ||
          "Unable to update two-factor authentication."
      );
    } finally {
      setTwoFactorLoading(false);
    }
  };

  const saveLanguage = () => {
    let existingSettings;

    try {
      const savedSettings = JSON.parse(
        localStorage.getItem("healthyBuddySettings")
      );
      existingSettings =
        savedSettings && typeof savedSettings === "object"
          ? savedSettings
          : {};
    } catch {
      existingSettings = {};
    }

    localStorage.setItem(
      "healthyBuddySettings",
      JSON.stringify({
        ...existingSettings,
        language,
      })
    );

    setLanguageSaved(true);
    setTimeout(() => setLanguageSaved(false), 3000);
  };

  const saveCountry = () => {
  let existingSettings;

  try {
    const savedSettings = JSON.parse(
      localStorage.getItem("healthyBuddySettings")
    );
    existingSettings =
      savedSettings && typeof savedSettings === "object"
        ? savedSettings
        : {};
  } catch {
    existingSettings = {};
  }

  localStorage.setItem(
    "healthyBuddySettings",
    JSON.stringify({
      ...existingSettings,
      country,
    })
  );

  setCountrySaved(true);
  setTimeout(() => setCountrySaved(false), 3000);
};

  return (
    <main className="hb-settings-page">
      <div className="hb-settings-container">

        <button
          type="button"
          className="hb-settings-back"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={18} />
          Back
        </button>

        <header className="hb-settings-header">
          <div>
            <span className="hb-settings-eyebrow">
              ACCOUNT PREFERENCES
            </span>
            <h1>Settings</h1>
            <p>
              Manage your profile, security and Health Buddy preferences.
            </p>
          </div>

          <div className="hb-settings-header-icon">
            <HeartPulse size={30} />
          </div>
        </header>

        {/* PROFILE */}

        <section className="hb-settings-card">
          <div className="hb-settings-heading">
            <div className="hb-settings-icon">
              <UserRound size={21} />
            </div>

            <div>
              <h2>Profile Information</h2>
              <p>Your account information.</p>
            </div>
          </div>

          <div className="hb-profile-grid">
            <div className="hb-profile-field">
              <label>Full Name</label>
              <div className="hb-profile-value">
                {profile.name}
              </div>
            </div>

            <div className="hb-profile-field">
              <label>Email Address</label>
              <div className="hb-profile-value">
                {profile.email}
              </div>
            </div>
          </div>

          <p className="hb-settings-hint">
            Your profile details are currently managed through your account.
          </p>
        </section>

        {/* SECURITY */}

        <section className="hb-settings-card">
          <div className="hb-settings-heading">
            <div className="hb-settings-icon">
              <ShieldCheck size={21} />
            </div>

            <div>
              <h2>Security</h2>
              <p>Protect your Health Buddy account.</p>
            </div>
          </div>

          <div className="hb-security-status">
            <div className="hb-security-status-icon">
              <LockKeyhole size={22} />
            </div>

            <div className="hb-security-status-text">
              <h3>Two-Factor Authentication</h3>
              <p>
                Add an extra layer of protection when signing in.
              </p>
            </div>

            <span
              className={`hb-security-badge ${
                twoFactorEnabled ? "enabled" : "disabled"
              }`}
            >
              {twoFactorEnabled ? "Enabled" : "Disabled"}
            </span>
          </div>

          {twoFactorError && (
            <div className="hb-two-factor-error">
              <AlertCircle size={17} />
              {twoFactorError}
            </div>
          )}

          {twoFactorMessage && (
            <div className="hb-two-factor-success">
              <CheckCircle2 size={17} />
              {twoFactorMessage}
            </div>
          )}

          {!twoFactorEnabled && !twoFactorSetup && (
            <div className="hb-two-factor-action">
              <p>
                Use an authenticator application to generate secure
                verification codes.
              </p>

              <button
                type="button"
                className="hb-two-factor-button"
                onClick={startTwoFactorSetup}
                disabled={twoFactorLoading}
              >
                {twoFactorLoading
                  ? "Preparing setup..."
                  : "Set up two-factor authentication"}
              </button>
            </div>
          )}

          {twoFactorSetup && !twoFactorEnabled && (
            <div className="hb-two-factor-setup">
              <h3>Set up your authenticator</h3>

              <ol>
                <li>
                  Open Google Authenticator or another authenticator app.
                </li>
                <li>
                  Add an account and scan the QR code below.
                </li>
                <li>
                  Enter the six-digit code generated by the app.
                </li>
              </ol>

              <img
                src={twoFactorSetup.qrCode}
                alt="Authenticator setup QR code"
              />

              <p className="hb-two-factor-manual">
                Cannot scan? Enter this setup key manually:
              </p>

              <code>{twoFactorSetup.secret}</code>

              <form onSubmit={submitTwoFactorCode}>
                <label htmlFor="two-factor-setup-code">
                  Verification code
                </label>

                <input
                  id="two-factor-setup-code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={twoFactorCode}
                  onChange={(event) =>
                    setTwoFactorCode(
                      event.target.value.replace(/\D/g, "").slice(0, 6)
                    )
                  }
                  placeholder="Enter 6-digit code"
                  required
                />

                <button
                  className="hb-two-factor-button"
                  disabled={twoFactorLoading}
                >
                  {twoFactorLoading
                    ? "Verifying..."
                    : "Verify and enable"}
                </button>
              </form>
            </div>
          )}

          {twoFactorEnabled && (
            <form
              className="hb-two-factor-disable"
              onSubmit={submitTwoFactorCode}
            >
              <p>
                Your account is protected with two-factor authentication.
              </p>

              <label htmlFor="two-factor-disable-code">
                Enter a current authenticator code to disable it.
              </label>

              <input
                id="two-factor-disable-code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={twoFactorCode}
                onChange={(event) =>
                  setTwoFactorCode(
                    event.target.value.replace(/\D/g, "").slice(0, 6)
                  )
                }
                placeholder="Enter 6-digit code"
                required
              />

              <button
                className="hb-two-factor-button hb-two-factor-danger"
                disabled={twoFactorLoading}
              >
                {twoFactorLoading ? "Verifying..." : "Turn off 2FA"}
              </button>
            </form>
          )}
        </section>

        {/* APPEARANCE */}

        <section className="hb-settings-card">
          <div className="hb-settings-heading">
            <div className="hb-settings-icon">
              {theme === "dark" ? (
                <Moon size={21} />
              ) : (
                <Sun size={21} />
              )}
            </div>

            <div>
              <h2>Appearance</h2>
              <p>Choose how Health Buddy looks.</p>
            </div>
          </div>

          <div className="hb-theme-control">
            <button
              type="button"
              className={`hb-theme-option ${
                theme === "light" ? "active" : ""
              }`}
              onClick={() => changeTheme("light")}
              aria-pressed={theme === "light"}
            >
              <Sun size={20} />
              <span>Light Mode</span>
              {theme === "light" && <CheckCircle2 size={18} />}
            </button>

            <button
              type="button"
              className={`hb-theme-option ${
                theme === "dark" ? "active" : ""
              }`}
              onClick={() => changeTheme("dark")}
              aria-pressed={theme === "dark"}
            >
              <Moon size={20} />
              <span>Dark Mode</span>
              {theme === "dark" && <CheckCircle2 size={18} />}
            </button>
          </div>

          <p className="hb-settings-hint">
            Your appearance preference is saved automatically.
          </p>
        </section>

        {/* LANGUAGE */}

        <section className="hb-settings-card">
          <div className="hb-settings-heading">
            <div className="hb-settings-icon">
              <Languages size={21} />
            </div>

            <div>
              <h2>Language Preference</h2>
              <p>Choose your preferred language.</p>
            </div>
          </div>

          <div className="hb-language-control">
            <select
              value={language}
              onChange={(event) => {
                setLanguage(event.target.value);
                setLanguageSaved(false);
              }}
            >
              <option value="English">English</option>
              <option value="French">French</option>
            </select>

            <button
              type="button"
              className="hb-two-factor-button"
              onClick={saveLanguage}
            >
              Save preference
            </button>
          </div>

          {languageSaved && (
            <p className="hb-language-success">
              Preference saved successfully.
            </p>
          )}

          <p className="hb-settings-hint">
            This saves your language preference. Full application
            translation will be implemented separately.
          </p>
        </section>

        {/* COUNTRY PREFERENCE */}

<section className="hb-settings-card">
  <div className="hb-settings-heading">
    <div className="hb-settings-icon">
      <Globe size={21} />
    </div>

    <div>
      <h2>Country Preference</h2>
      <p>Choose your country for locally relevant health guidance.</p>
    </div>
  </div>

  <div className="hb-language-control">
    <select
      value={country}
      onChange={(event) => {
        setCountry(event.target.value);
        setCountrySaved(false);
      }}
    >
      <option value="Cameroon">Cameroon</option>
      <option value="Nigeria">Nigeria</option>
      <option value="Ghana">Ghana</option>
      <option value="Kenya">Kenya</option>
      <option value="South Africa">South Africa</option>
      <option value="United States">United States</option>
      <option value="United Kingdom">United Kingdom</option>
      <option value="France">France</option>
      <option value="Canada">Canada</option>
      <option value="India">India</option>
    </select>

    <button
      type="button"
      className="hb-two-factor-button"
      onClick={saveCountry}
    >
      Save country
    </button>
  </div>

  {countrySaved && (
    <p className="hb-language-success">
      Country preference saved successfully.
    </p>
  )}
</section>

        {/* ABOUT */}

        <section className="hb-settings-card">
          <div className="hb-settings-heading">
            <div className="hb-settings-icon">
              <Info size={21} />
            </div>

            <div>
              <h2>About Health Buddy</h2>
              <p>Learn more about the application.</p>
            </div>
          </div>

          <div className="hb-about-content">
            <div className="hb-about-brand">
              <HeartPulse size={25} />
              <span>Health Buddy</span>
            </div>

            <p>
              Health Buddy provides accessible health information and
              guidance to help people better understand their health.
            </p>

            <div className="hb-medical-disclaimer">
              <strong>Medical Disclaimer</strong>
              <p>
                Health Buddy is an informational tool, not a replacement
                for professional medical diagnosis, treatment or advice.
                Always seek help from a qualified healthcare professional
                when necessary. In an emergency, contact local emergency
                services or go to the nearest hospital.
              </p>
            </div>

            <span className="hb-settings-version">
              Health Buddy · Version 1.0
            </span>
          </div>
        </section>

      </div>
    </main>
  );
}

export default Settings;