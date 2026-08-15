import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";
const UPLOAD_API_KEY = import.meta.env.VITE_UPLOAD_API_KEY || "";

/**
 * Uploads an audio file to the backend and returns { text, words }.
 * @param {File} file
 * @param {(percent: number) => void} [onProgress]
 */
export async function transcribeAudio(file, onProgress) {
  const formData = new FormData();
  formData.append("audio", file);

  const headers = {};
  if (UPLOAD_API_KEY) headers["X-API-Key"] = UPLOAD_API_KEY;

  const res = await axios.post(`${API_URL}/transcribe`, formData, {
    headers,
    onUploadProgress: (evt) => {
      if (onProgress && evt.total) {
        onProgress(Math.round((evt.loaded / evt.total) * 100));
      }
    },
  });
  return res.data;
}


/**
 * Translates a single word/phrase into targetLang.
 * @param {string} text
 * @param {string} targetLang - ISO 639-1 code, e.g. "fa", "en", "de"
 * @returns {Promise<string>} translated text
 */
export async function translateWord(text, targetLang) {
  const headers = {};
  if (UPLOAD_API_KEY) headers["X-API-Key"] = UPLOAD_API_KEY;

  const res = await axios.post(
    `${API_URL}/translate`,
    { text, targetLang },
    { headers }
  );
  return res.data.translation;
}

