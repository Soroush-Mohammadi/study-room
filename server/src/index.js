// src/index.js

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const transcribeRouter = require("./routes/transcribe");
const translateRouter = require("./routes/translate");

const app = express();
const PORT = process.env.PORT || 3000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";

app.use(
  cors({
    origin: CLIENT_ORIGIN.split(",").map((o) => o.trim()),
  })
);

// Rate-limit the transcription endpoint specifically — it's the
// expensive/paid one, so it's the one worth protecting most.
const transcribeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many transcription requests. Please try again later." },
});
app.use("/api/transcribe", transcribeLimiter);

// Translation is cheap per-call but can still be hit repeatedly by clicks —
// give it its own, more generous limiter.
const translateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many translation requests. Please try again later." },
});
app.use("/api/translate", translateLimiter);

app.use("/api", transcribeRouter);
app.use("/api", translateRouter);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use((req, res) => {
  res.status(404).json({ error: "Not found." });
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
  if (!process.env.ASSEMBLYAI_API_KEY) {
    console.warn("⚠️  ASSEMBLYAI_API_KEY is not set — transcription requests will fail.");
  }
  if (!process.env.UPLOAD_API_KEY) {
    console.warn("⚠️  UPLOAD_API_KEY is not set — the upload endpoint is open to anyone with the URL.");
  }
});
