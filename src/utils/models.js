// Model catalog. Prices are USD per 1M tokens, taken from the sources noted below.
// Every entry carries the date the price was last checked. Prices change often:
// re-check the `source` link and update `checked` when you edit a row.
//
// `energyClass` is NOT a measurement. No provider has published per-model energy for
// these models, so each one is assigned a size class (see impact.js for what that means).

export const PRICES_CHECKED = '2026-11-29'

export const MODELS = [
  // ---- Anthropic (list prices, Anthropic pricing page / launch coverage) ----
  {
    id: 'claude-opus-5-5', label: 'Claude Opus 5.5', provider: 'Anthropic',
    aliases: ['claude-opus-5.5', 'opus-5.5'],
    input: 4, output: 20, cachedInput: 0.2, cacheWriteMultiplier: 1.25,
    energyClass: 'large', checked: PRICES_CHECKED,
    source: 'https://platform.claude.com/docs/en/about-claude/pricing'
  },
  {
    id: 'claude-sonnet-5-5', label: 'Claude Sonnet 5.5', provider: 'Anthropic',
    aliases: ['claude-sonnet-5.5', 'sonnet-5.5'],
    input: 2, output: 10, cachedInput: 0.1, cacheWriteMultiplier: 1.25,
    energyClass: 'mid', checked: PRICES_CHECKED,
    source: 'https://platform.claude.com/docs/en/about-claude/pricing'
  },
  {
    id: 'claude-haiku-5-5', label: 'Claude Haiku 5.5', provider: 'Anthropic',
    aliases: ['claude-haiku-5.5', 'haiku-5.5'],
    input: 0.1, output: 0.5, cachedInput: 0.01, cacheWriteMultiplier: 1.25,
    // Prompts over 100k tokens are billed at higher rates.
    longContext: { threshold: 100000, input: 0.5, output: 2.5 },
    energyClass: 'small', checked: PRICES_CHECKED,
    source: 'https://platform.claude.com/docs/en/about-claude/pricing'
  },
  {
    id: 'claude-fable-5-1', label: 'Claude Fable 5.1', provider: 'Anthropic',
    aliases: ['claude-fable-5.1', 'claude-fable-5-2', 'claude-fable-5.2', 'claude-fable-5'],
    input: 10, output: 50, cachedInput: null, cacheWriteMultiplier: 1.25,
    energyClass: 'large', checked: PRICES_CHECKED,
    note: 'Price shown is Fable 5.1. Fable 5.2 was not separately confirmed; verify before relying on it.',
    source: 'https://platform.claude.com/docs/en/about-claude/pricing'
  },

  // ---- OpenAI (launch coverage; verify against developers.openai.com pricing) ----
  {
    id: 'gpt-6-astra', label: 'GPT-6 Astra', provider: 'OpenAI',
    aliases: ['gpt-6-astra'],
    input: 10, output: 50, cachedInput: 1, cacheWriteMultiplier: null,
    energyClass: 'large', checked: PRICES_CHECKED,
    source: 'https://developers.openai.com/api/docs/pricing'
  },
  {
    id: 'gpt-6-sol', label: 'GPT-6 Sol', provider: 'OpenAI',
    aliases: ['gpt-6-sol'],
    input: 2, output: 10, cachedInput: null, cacheWriteMultiplier: null,
    energyClass: 'mid', checked: PRICES_CHECKED,
    source: 'https://developers.openai.com/api/docs/pricing'
  },
  {
    id: 'gpt-6-1-terra', label: 'GPT-6.1 Terra', provider: 'OpenAI',
    aliases: ['gpt-6.1-terra', 'gpt-6-terra'],
    input: 1, output: 5, cachedInput: 0.05, cacheWriteMultiplier: null,
    energyClass: 'mid', checked: PRICES_CHECKED,
    source: 'https://developers.openai.com/api/docs/pricing'
  },
  {
    id: 'gpt-6-luna', label: 'GPT-6 Luna', provider: 'OpenAI',
    aliases: ['gpt-6-luna'],
    input: 0.1, output: 0.5, cachedInput: null, cacheWriteMultiplier: null,
    energyClass: 'small', checked: PRICES_CHECKED,
    source: 'https://developers.openai.com/api/docs/pricing'
  }
]

export const CUSTOM_MODEL_ID = 'custom'

// Build a one-off model from user-entered prices (for anything not in the catalog).
export function makeCustomModel({ label, input, output, energyClass }) {
  return {
    id: CUSTOM_MODEL_ID,
    label: label || 'Custom model',
    provider: 'Custom',
    aliases: [],
    input: Number(input) || 0,
    output: Number(output) || 0,
    cachedInput: null,
    cacheWriteMultiplier: null,
    energyClass: energyClass || 'mid',
    checked: 'user-entered',
    source: null
  }
}

export function normalizeModelName(name) {
  return String(name || '')
    .toLowerCase()
    .trim()
    .replace(/^(openai|anthropic)[/:]/, '')
    .replace(/-\d{4}-?\d{2}-?\d{2}$/, '') // strip -20261001 / -2026-10-01 date suffixes
    .replace(/\./g, '-')
    .replace(/\s+/g, '-')
}

// Find a catalog model from an API model string. Returns null if nothing matches.
export function findModel(name, models = MODELS) {
  const n = normalizeModelName(name)
  if (!n) return null
  return (
    models.find(m => [m.id, ...m.aliases].some(a => normalizeModelName(a) === n)) ||
    models.find(m => [m.id, ...m.aliases].some(a => n.startsWith(normalizeModelName(a)))) ||
    null
  )
}
