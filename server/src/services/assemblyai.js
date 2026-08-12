// src/services/assemblyai.js
// Thin wrapper around the AssemblyAI REST API: upload a local file,
// request a transcript, poll until done, return word-level timestamps.

const axios = require("axios");
const fs = require("fs");

const BASE_URL = "https://api.assemblyai.com/v2";
const POLL_INTERVAL_MS = 2500;
const POLL_TIMEOUT_MS = 10 * 60 * 1000; // 10 minutes, generous for long files

function getClient() {
  const apiKey = process.env.ASSEMBLYAI_API_KEY;
  if (!apiKey) {
    throw new Error("ASSEMBLYAI_API_KEY is not set on the server.");
  }
  return axios.create({
    baseURL: BASE_URL,
    headers: { authorization: apiKey },
  });
}

async function uploadAudio(client, filePath) {
  const stream = fs.createReadStream(filePath);
  const { data } = await client.post("/upload", stream, {
    headers: { "content-type": "application/octet-stream" },
    maxBodyLength: Infinity,
    maxContentLength: Infinity,
  });
  return data.upload_url;
}

async function requestTranscript(client, audioUrl) {
  const { data } = await client.post("/transcript", { audio_url: audioUrl });
  return data.id;
}

async function pollTranscript(client, id) {
  const deadline = Date.now() + POLL_TIMEOUT_MS;
  while (Date.now() < deadline) {
    const { data } = await client.get(`/transcript/${id}`);
    if (data.status === "completed") return data;
    if (data.status === "error") {
      throw new Error(`AssemblyAI transcription error: ${data.error}`);
    }
    await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
  }
  throw new Error("Transcription timed out.");
}

/**
 * Transcribes a local audio file and returns { text, words }.
 * words: [{ text, start, end }] with start/end in milliseconds.
 */
async function transcribeFile(filePath) {
  const client = getClient();
  const audioUrl = await uploadAudio(client, filePath);
  const transcriptId = await requestTranscript(client, audioUrl);
  const result = await pollTranscript(client, transcriptId);

  const words = (result.words || []).map((w) => ({
    text: w.text,
    start: w.start,
    end: w.end,
  }));

  return { text: result.text, words };
}

module.exports = { transcribeFile };
