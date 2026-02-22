import { createRequire } from 'module';
const require = createRequire(import.meta.url);

// Middleware function
const i18n = (req, res, next) => {
    // Reload locales in dev mode to pick up changes
    const locales = {
        en: require('../locales/en.json'),
        ta: require('../locales/ta.json')
    };

    // Determine language from query string, cookie (not impl yet), or default to 'en'
    let lang = req.query.lang || 'en';

    // Fallback if lang not supported
    if (!locales[lang]) {
        lang = 'en';
    }

    // Make content available easily
    const translations = locales[lang];

    // Helper function to get translation
    res.locals.t = (key) => {
        const keys = key.split('.');
        let value = translations;
        for (const k of keys) {
            if (!value) break;
            value = value[k];
        }
        if (value === undefined) {
            console.warn(`Missing translation for key: ${key} in lang: ${lang}`);
            return key;
        }
        return value;
    };

    // Expose current lang to view for toggle buttons
    res.locals.currentLang = lang;
    res.locals.locale = lang; // Explicitly set locale for views

    // Persist lang selection in links (helper to append query param)
    res.locals.urlWithLang = (url) => {
        return url + (url.includes('?') ? '&' : '?') + 'lang=' + lang;
    };

    next();
};

export default i18n;
