import { getLang } from '../i18n'

/**
 * Detect the script of a string.
 * Returns 'devanagari', 'tamil', or 'latin'.
 */
function detectScript(s) {
  for (const ch of s) {
    const cp = ch.codePointAt(0)
    if (cp >= 0x0900 && cp <= 0x097F) return 'devanagari'
    if (cp >= 0x0B80 && cp <= 0x0BFF) return 'tamil'
  }
  return 'latin'
}

/**
 * Map language id to the preferred script.
 *   hi       → devanagari
 *   ta       → tamil
 *   en       → latin
 *   hinglish → latin
 */
const LANG_SCRIPT = { hi: 'devanagari', ta: 'tamil', en: 'latin', hinglish: 'latin' }

/**
 * Return the customer's display name in the current (or given) language.
 *
 * It picks the first alias whose script matches the target language.
 * Falls back to c.name (the English/Latin primary name).
 */
export function localizedName(c, lang) {
  const target = LANG_SCRIPT[lang || getLang()] || 'latin'

  // For latin-script languages, the primary name is already correct
  if (target === 'latin') return c.name

  // Search aliases for a matching script
  const aliases = c.aliases || []
  for (const alias of aliases) {
    if (detectScript(alias) === target) return alias
  }

  // Fallback to primary name if no matching alias found
  return c.name
}
