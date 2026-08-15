

const axios = require('axios');

function getConfig() {
    const url = process.env.LIBRETRANSLATE_URL || "https://libretranslate.com";
    const apiKey = process.env.LIBRETRANSLATE_API_KEY || "";
    return { url: url.replace(/\/$/, ""), apiKey };
}

/**
 * Translates a single word/phrase.
 * @param {string} text
 * @param {string} targetLang - ISO 639-1 code, e.g. "fa", "en", "de"
 * @param {string} [sourceLang] - defaults to "auto"
 * @returns {Promise<string>} translated text
 */

async function translateText(text, targetLang, sourceLang = "auto") {
    const { url, apiKey } = getConfig();

    const body = {
        q: text,
        source: sourceLang,
        target: targetLang,
        format: "text",
    };
    if (apiKey) body.api_key = apiKey;

    const { data } = await axios.post(`${url}/translate`, body, {
        headers: { "Content-Type": "application/json" },
        timeout: 10000,
    });

    if (!data || typeof data.translatedText !== "string") {
        throw new Error("Unexpected response from translation service.");
    }
    return data.translatedText;
}

module.exports = { translateText }




