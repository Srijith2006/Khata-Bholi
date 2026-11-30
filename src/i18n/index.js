import en from './en.js'
import hi from './hi.js'
import hinglish from './hinglish.js'
import ta from './ta.js'

const LANGS = { en, hi, hinglish, ta }
const LANG_KEY = 'khataboli_lang'

// Map internal lang id to speech recognition BCP-47
export const SR_LANG = { en: 'en-IN', hi: 'hi-IN', hinglish: 'hi-IN', ta: 'ta-IN' }
// Map internal lang id to TTS voice language
export const TTS_LANG = { en: 'en-IN', hi: 'hi-IN', hinglish: 'en-IN', ta: 'ta-IN' }
// Display labels for the language selector
export const LANG_LABELS = { en: 'English', hi: 'हिन्दी', hinglish: 'Hinglish', ta: 'தமிழ்' }
export const LANG_IDS = ['en', 'hi', 'hinglish', 'ta']

let _lang = (() => {
  if (typeof localStorage === 'undefined') return 'en'
  return localStorage.getItem(LANG_KEY) || 'en'
})()

export function getLang() { return _lang }

export function setLang(id) {
  if (!LANGS[id]) return
  _lang = id
  if (typeof localStorage !== 'undefined') localStorage.setItem(LANG_KEY, id)
}

/** Look up an i18n key. If the value is a function, pass params. */
export function t(key, ...params) {
  const val = LANGS[_lang]?.[key] ?? LANGS.en[key]
  if (val === undefined) return `[${key}]`
  if (typeof val === 'function') return val(...params)
  return val
}

/** Get the full strings object for the current language */
export function strings() { return LANGS[_lang] || LANGS.en }

/** Get ALL keys defined across all language files */
export function allKeys() {
  const keys = new Set()
  for (const lang of Object.values(LANGS)) {
    for (const k of Object.keys(lang)) keys.add(k)
  }
  return [...keys]
}

/** Get the strings object for a specific language */
export function stringsFor(langId) { return LANGS[langId] || LANGS.en }
