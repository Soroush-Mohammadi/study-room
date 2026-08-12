// src/routes/transcribe.js

const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const { transcribeFile } = require("../services/assemblyai");
const cache = require("../cache");

const router = express.Router();

const MAX_FILE_SIZE_BYTES = 100 * 1024 * 1024; // 100 MB
const ALLOWED_MIME_PREFIXES = ["audio/", "video/"]; // video/ covers e.g. audio-only .mp4/.webm containers

const upload = multer({
  dest: process.env.VERCEL ? "/tmp" : path.join(__dirname, "..", "..", "uploads"),
  limits: { fileSize: MAX_FILE_SIZE_BYTES },
  fileFilter: (req, file, cb) => {
    const ok = ALLOWED_MIME_PREFIXES.some((p) => file.mimetype.startsWith(p));
    if (!ok) {
      return cb(new Error("Unsupported file type. Please upload an audio file."));
    }
    cb(null, true);
  },
});

// Optional shared-secret auth. If UPLOAD_API_KEY is unset, this is a no-op —
// fine for local dev, but set it before deploying anywhere public.
function requireApiKey(req, res, next) {
  const expected = process.env.UPLOAD_API_KEY;
  if (!expected) return next();
  const provided = req.header("X-API-Key");
  if (provided !== expected) {
    return res.status(401).json({ error: "Missing or invalid X-API-Key header." });
  }
  next();
}

router.post("/transcribe", requireApiKey, (req, res) => {
  upload.single("audio")(req, res, async (err) => {
    if (err) {
      const status = err.code === "LIMIT_FILE_SIZE" ? 413 : 400;
      return res.status(status).json({ error: err.message });
    }
    if (!req.file) {
      return res.status(400).json({ error: "No audio file was uploaded." });
    }

    const filePath = req.file.path;

    try {
      const fileHash = await cache.hashFile(filePath);
      const cached = cache.get(fileHash);
      if (cached) {
        cleanup(filePath);
        return res.json({ ...cached, cached: true });
      }

      const result = await transcribeFile(filePath);
      cache.set(fileHash, result);
      cleanup(filePath);
      res.json({ ...result, cached: false });
    } catch (error) {
      cleanup(filePath);
      console.error("Transcription failed:", error.message);
      res.status(502).json({ error: "Transcription failed: " + error.message });
    }
  });
});

function cleanup(filePath) {
  fs.unlink(filePath, () => { }); // best-effort, ignore errors
}

module.exports = router;
