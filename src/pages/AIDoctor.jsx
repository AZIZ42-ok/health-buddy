import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { getAuthItem } from "../auth";
import "./AIDoctor.css";

function AIDoctor() {
  const [symptoms, setSymptoms] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!symptoms.trim()) {
      setError("Please describe your symptoms first.");
      return;
    }

    setLoading(true);
    setError("");
    setAnswer("");

    try {
      const token = getAuthItem("token");

      const response = await api.post(
        "/ai-doctor/ask",
        { symptoms: symptoms.trim() },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setAnswer(response.data.answer);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to contact the AI Doctor. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ai-doctor-page">
      <header className="ai-doctor-header">
        <Link to="/dashboard" className="ai-doctor-brand">
          Health <strong>Buddy</strong>
        </Link>

        <Link to="/dashboard" className="ai-back-link">
          ← Back to Dashboard
        </Link>
      </header>

      <main className="ai-doctor-main">
        <section className="ai-doctor-intro">
          <span className="ai-doctor-tag">YOUR AI HEALTH ASSISTANT</span>
          <h1>How are you feeling today?</h1>
          <p>
            Describe what you are experiencing. Health Buddy can
            provide general health information and guidance.
          </p>
        </section>

        <form className="ai-doctor-form" onSubmit={handleSubmit}>
          <label htmlFor="symptoms">Describe your symptoms</label>

          <textarea
            id="symptoms"
            value={symptoms}
            onChange={(e) => setSymptoms(e.target.value)}
            placeholder="For example: I have had a headache and fever for two days..."
            maxLength={2000}
            rows={7}
            disabled={loading}
          />

          <div className="ai-character-count">
            {symptoms.length}/2000 characters
          </div>

          {error && (
            <div className="ai-error" role="alert">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !symptoms.trim()}
          >
            {loading ? "Preparing your guidance..." : "Get health guidance"}
          </button>
        </form>

        {loading && (
          <div className="ai-loading">
            Please wait while Health Buddy prepares your response.
          </div>
        )}

        {answer && (
          <section className="ai-answer">
            <h2>Your health guidance</h2>
            <div className="ai-answer-content">
              {answer}
            </div>
          </section>
        )}

        <aside className="ai-safety">
          <strong>Important health notice</strong>
          <p>
            Health Buddy does not provide medical diagnoses or replace
            a qualified healthcare professional. If you have severe or
            rapidly worsening symptoms, seek urgent medical attention.
          </p>
        </aside>
      </main>
    </div>
  );
}

export default AIDoctor;