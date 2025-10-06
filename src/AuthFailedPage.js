import { useState } from "react";
import "./AuthFailedPage.css";

export default function AuthFailedPage() {
  const [statusMsg, setStatusMsg] = useState(""); // for 3-step progress
  const [hints, setHints] = useState([]);         // for AI suggestions
  const [loading, setLoading] = useState(false);
  const [showHints, setShowHints] = useState(false);

  const handleGetHints = async () => {
  setLoading(true);
  setHints([]);
  setStatusMsg("");
  setShowHints(true);

  // Fire off the Python request (don't await yet)
  const pythonPromise = fetch("http://localhost:5000/run-python", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ args: [] })
  }).then(async (response) => {
    if (!response.ok) throw new Error("Failed to run Python script");
    const data = await response.json();
    return data.result || [];
  });

  // Show status messages while Python is working
  const statusMessages = [
    "🔄 Retrieving information...",
    "🔄 Analyzing data...",
    "✨ Generating AI-powered suggestions..."
  ];

  for (let msg of statusMessages) {
    setStatusMsg(msg);
    await new Promise(r => setTimeout(r, 5000));
  }

  try {
    // Now wait for Python to finish (it may already be done by now)
    const allHints = await pythonPromise;
    const newHints = [];

    // Clear status once hints start
    setStatusMsg("");

    for (let hint of allHints) {
      let currentText = "";
      newHints.push("");

      for (let char of hint) {
        currentText += char;
        newHints[newHints.length - 1] = currentText;
        setHints([...newHints]);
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
              {loading ? "✨ Processing..." : "💡 Review your attempt"}
            </button>
          </div>

          {/* Panel */}
          {showHints && (
            <div className="hints-list">
              {/* Show status messages while loading */}
              {statusMsg && <p className="hint-item">{statusMsg}</p>}

              {/* Show header + final hints only when hints exist */}
              {hints.length > 0 && (
                <>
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
                    <p key={index} className="hint-item">{hint}</p>
                  ))}
                </>
              )}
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
