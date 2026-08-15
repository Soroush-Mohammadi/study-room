

const express = require("express");
const { translateText } = require("../services/libretranslate");
const translateCache = require("../translateCache");


const router = express.Router();


function requireApiKey(req, res, next) {
    const expected = process.env.UPLOAD_API_KEY;
    if (!expected) return next();
    const provided = req.header("X-API-Key");
    if (provided !== expected) {
        return res.status(401).json({ error: "Missing or invalid X-API-Key header." });
    }
    next();
}

router.post("/translate", requireApiKey, express.json(), async (req, res) => {
    const { text, targetLang } = req.body || {};

    if (!text || typeof text !== "string") {
        return res.status(400).json({ error: "'text' is required." });
    }
    if (!targetLang || typeof targetLang !== "string") {
        return res.status(400).json({ error: "'targetLang' is required." });
    }

    try {
        const cached = translateCache.get(text, targetLang);
        if (cached) {
            return res.json({ translation: cached, cached: true });
        }

        const translation = await translateText(text, targetLang);
        translateCache.set(text, targetLang, translation);
        res.json({ translation, cached: false });
    } catch (error) {
        console.error("Translation failed:", error.message);
        res.status(502).json({ error: "Translation failed: " + error.message });
    }
});

module.exports = router;