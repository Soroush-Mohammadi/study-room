// src/cache.js
// Minimal in-memory cache so re-uploading the same audio file doesn't
// re-pay for transcription. Keyed by a SHA-256 hash of the file's bytes.
// Not persisted across restarts — swap for Redis/SQLite if that matters.

const crypto = require("crypto");
const fs = require("fs");

const store = new Map();

function hashFile(filePath) {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash("sha256");
    const stream = fs.createReadStream(filePath);
    stream.on("data", (chunk) => hash.update(chunk));
    stream.on("end", () => resolve(hash.digest("hex")));
    stream.on("error", reject);
  });
}

function get(key) {
  return store.get(key);
}

function set(key, value) {
  store.set(key, value);
}

module.exports = { hashFile, get, set };
