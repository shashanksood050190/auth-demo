import { useState } from "react";
import "./AuthFailedPage.css";

export default function AuthFailedPage() {
  const [hints, setHints] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showHints, setShowHints] = useState(false);

  const handleGetHints = async () => {
    setLoading(true);
    setHints([]);
    setShowHints(true);

    try {
      const response = await fetch("http://localhost:5000/run-python", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ args: [] })
      });

      if (!response.ok) throw new Error("Failed to run Python script");

      const allHints = (await response.json()).result || [];

      const newHints = [];

      for (let hint of allHints) {
        let currentText = "";
        newHints.push(""); // start a new line for this hint

        for (let char of hint) {
          currentText += char;
          // update the last element in the array directly
          newHints[newHints.length - 1] = currentText;

          // trigger re-render
          setHints([...newHints]);

          // simulate typing
          await new Promise(r => setTimeout(r, 15));
        }
      }

    } catch (err) {
      console.error(err);
      alert("Error running AI review");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="card">
        <div className="icon">!</div>
        <h2 className="title">Authentication failed</h2>
        <p className="message">
          You have 2 attempt(s) remaining. We recommend reviewing your previous attempt for helpful guidance before trying again. If needed, contact your financial specialist.
        </p>

        <div className="button-group">
          <div className="review-section">
            <button
              className={`ai-hints-button small ${loading ? "loading" : ""}`}
              onClick={handleGetHints}
              disabled={loading}
            >
              {loading ? "✨ Generating AI-powered suggestions..." : "💡 Review your attempt"}
            </button>
          </div>

          {/* Hints expandable section (moved here) */}
          {hints.length > 0 && showHints && (
            <div className="hints-list">
              <div className="hints-header">
                <h4>Consider the following before retrying:</h4>
                <button
                  className="close-hints"
                  onClick={() => setShowHints(false)}
                >
                  ×
                </button>
              </div>
              {hints.map((hint, index) => (
                <p key={index} className="hint-item">
                  {hint}
                </p>
              ))}
            </div>
          )}

          <button
            className="retry-button"
            onClick={() => alert("Retry button clicked")}
          >
            Try again
          </button>
        </div>
      </div>
    </div>
  );
}
