// src/services/mymemory.js
// Wrapper around the MyMemory Translation API — free, no API key needed
// for reasonable usage (~5000 words/day anonymously, more with an email
// passed via MYMEMORY_EMAIL for a higher limit).
// Docs: https://mymemory.translated.net/doc/spec.php
//
// MyMemory is a *translation memory* service, not a dictionary: for a
// single input word it can return its best-matching sentence from a
// corpus instead of a word-level translation, if no clean word-level
// match exists. To reduce that, we look at the `matches` array (a list
// of candidate translations with quality/match scores) and prefer a
// short, high-confidence candidate over the primary result when one
// is available.

const axios = require("axios");

const BASE_URL = "https://api.mymemory.translated.net/get";

// A candidate translation counts as "word-level" if it doesn't look like
// a full sentence — no sentence-ending punctuation, and not too many words.
function looksLikeSingleTerm(str) {
  if (!str) return false;
  const trimmed = str.trim();
  if (/[.!?]\s*$/.test(trimmed)) return false;
  const wordCount = trimmed.split(/\s+/).length;
  return wordCount <= 3;
}

function pickBestTranslation(data, fallback) {
  const matches = Array.isArray(data.matches) ? data.matches : [];
  if (matches.length === 0) return fallback;

  const candidates = matches
    .filter((m) => typeof m.translation === "string" && m.translation.trim())
    .map((m) => ({
      text: m.translation.trim(),
      // MyMemory gives "match" (0-1 similarity) and "quality" (0-100,
      // sometimes a string) — normalize quality and combine.
      score:
        (Number(m.match) || 0) +
        (Number(m.quality) || 0) / 100,
    }))
    .sort((a, b) => b.score - a.score);

  // Prefer the highest-scoring candidate that looks like a single
  // term/short phrase rather than a full sentence.
  const wordLevel = candidates.find((c) => looksLikeSingleTerm(c.text));
  if (wordLevel) return wordLevel.text;

  return fallback;
}

/**
 * Translates a single word/phrase.
 * @param {string} text
 * @param {string} targetLang - ISO 639-1 code, e.g. "fa", "en", "de"
 * @param {string} [sourceLang] - defaults to "de"
 * @returns {Promise<string>} translated text
 */
async function translateText(text, targetLang, sourceLang = "de") {
  const email = process.env.MYMEMORY_EMAIL || "";

  const { data } = await axios.get(BASE_URL, {
    params: {
      q: text,
      langpair: `${sourceLang}|${targetLang}`,
      ...(email ? { de: email } : {}),
    },
    timeout: 10000,
  });

  if (!data || !data.responseData || typeof data.responseData.translatedText !== "string") {
    throw new Error("Unexpected response from translation service.");
  }

  // MyMemory returns a 200 with an error message embedded in the text
  // for some failure modes (e.g. quota exceeded) rather than an HTTP error.
  if (data.responseStatus && data.responseStatus !== 200) {
    throw new Error(data.responseDetails || "Translation service returned an error.");
  }

  return pickBestTranslation(data, data.responseData.translatedText);
}

module.exports = { translateText };
