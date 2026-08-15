

const store = new Map();


function makeKey(text, targetLang) {
    return `${text.trim().toLowerCase()}::${targetLang}`;
}

function get(text, targetLang) {
    return store.get(makeKey(text, targetLang));
}

function set(text, targetLang, translation) {
    store.set(makeKey(text, targetLang), translation);
}

module.exports = { get, set };