const express = require("express");
const cors = require("cors");
const { spawn } = require("child_process"); // spawn for streaming
const path = require("path");

const app = express();

app.use(cors());
app.use(express.json());

// Streaming endpoint
app.get("/stream-python", (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  // __dirname is the folder where server.js lives
  const pythonPath = path.join(__dirname, "../venv/Scripts/python.exe");
  const scriptPath = path.join(__dirname, "../src/generateHintsForTransaction.py");

  const py = spawn(pythonPath, [scriptPath]);

  py.stdout.on("data", (data) => {
    const lines = data.toString().split("\n").filter(Boolean);
    lines.forEach((line) => {
      res.write(`data: ${line}\n\n`); // SSE format
    });
  });

  py.stderr.on("data", (err) => {
    console.error("Python stderr:", err.toString());
    res.write(`data: ERROR: ${err.toString()}\n\n`);
  });

  py.on("close", () => {
    res.write("event: end\ndata: [DONE]\n\n");
    res.end();
  });
});

app.listen(5000, () => console.log("Server running on http://localhost:5000"));
