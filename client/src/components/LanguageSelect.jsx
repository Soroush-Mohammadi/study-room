// A short, curated list — LibreTranslate supports more, but this keeps
// the dropdown usable. Extend as needed to match your instance's
// supported languages (GET /languages on your LibreTranslate server).
export const LANGUAGES = [
    { code: "fa", label: "فارسی" },
    { code: "en", label: "English" },
    { code: "ar", label: "العربية" },
    { code: "de", label: "Deutsch" },
    { code: "fr", label: "Français" },
    { code: "es", label: "Español" },
    { code: "tr", label: "Türkçe" },
    { code: "ru", label: "Русский" },
];

export default function LanguageSelect({ value, onChange }) {
    return (
        <div className="language-select">
            <label htmlFor="targetLang">Translate to</label>
            <select
                id="targetLang"
                value={value}
                onChange={(e) => onChange(e.target.value)}
            >
                {LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                        {lang.label}
                    </option>
                ))}
            </select>
        </div>
    );
}
