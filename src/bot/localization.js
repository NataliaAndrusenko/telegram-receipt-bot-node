const path = require('path');
const fs = require('fs');

const logger = require('../logger');

const DEFAULT_LANGUAGE = 'ua';

// Load locale files synchronously on startup (simple for prototype)
function loadLocale(code) {
  try {
    const filePath = path.join(__dirname, '..', '..', 'locales', `${code}.json`);
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    logger.error('Failed to load locale file', { code, error: err.message });
    return {};
  }
}

const locales = {
  ua: loadLocale('ua'),
  en: loadLocale('en'),
  de: loadLocale('de'),
};

// In-memory storage for chat language preferences
const chatLanguages = new Map();

function setLanguage(chatId, languageCode) {
  if (!locales[languageCode]) {
    logger.error('Attempted to set unsupported language', { chatId, languageCode });
    return;
  }
  chatLanguages.set(chatId, languageCode);
  logger.info('Language set for chat', { chatId, languageCode });
}

function getLanguage(chatId) {
  return chatLanguages.get(chatId) || DEFAULT_LANGUAGE;
}

function translateByLanguage(languageCode, key) {
  const locale = locales[languageCode] || locales[DEFAULT_LANGUAGE] || {};
  return locale[key] || key;
}

function t(chatId, key) {
  const languageCode = getLanguage(chatId);
  return translateByLanguage(languageCode, key);
}

module.exports = {
  DEFAULT_LANGUAGE,
  setLanguage,
  getLanguage,
  t,
  translateByLanguage,
};

