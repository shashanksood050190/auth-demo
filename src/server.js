const express = require("express");
const cors = require("cors");
const { exec } = require("child_process"); // to run Python
const app = express();

app.use(cors());
app.use(express.json());

app.post("/run-python", (req, res) => {
  // Example: pass arguments if needed
  const args = req.body.args || [];

  const path = require("path");
  const { exec } = require("child_process");

  // __dirname is the folder where server.js lives
  const pythonPath = path.join(__dirname, "../venv/Scripts/python.exe");
  const scriptPath = path.join(__dirname, "../src/generateHints.py");

  exec(`"${pythonPath}" "${scriptPath}" ${args.join(" ")}`, (error, stdout, stderr) => {
    if (error) {
      console.error("Exec error:", error.message);
      return res.status(500).json({ error: error.message });
    }
    if (stderr) {
      console.error("Python stderr:", stderr);
    }

    // Clean up Python output
    const result = stdout
      .split("\n")
      .map(line => line.trim())
      .filter(line => line.length > 0);
    res.json({ result });
  });
});

app.listen(5000, () => console.log("Server running on http://localhost:5000"));
