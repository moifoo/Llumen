// Model catalog. Prices are USD per 1M tokens, copied from the providers' own pricing pages:
//   Anthropic: https://platform.claude.com/docs/en/about-claude/pricing
//   OpenAI:    https://developers.openai.com/api/docs/pricing
// Prices change often. When you edit a row, re-check the source page and update `checked`.
// Prices are for STANDARD processing (not batch, not fast mode, no regional uplift).
//
// Fields
//   input / output     base price per 1M tokens
//   cachedInput        price per 1M cache-read tokens (null = not priced separately, billed as input)
//   cacheWrite5m/1h    multiplier on the input price for cache-creation tokens (Anthropic)
//   longContext        higher rates once the prompt exceeds `threshold` tokens
//   tokenizer          'o200k' when OpenAI's public o200k_base tokenizer is known to match

export const PRICES_CHECKED = '2026-11-30'

const ANTHROPIC_SRC = 'https://platform.claude.com/docs/en/about-claude/pricing'
const OPENAI_SRC = 'https://developers.openai.com/api/docs/pricing'

const anthropic = m => ({
  provider: 'Anthropic', source: ANTHROPIC_SRC, checked: PRICES_CHECKED,
  cacheWrite5m: 1.25, cacheWrite1h: 2, ...m
})
const openai = m => ({
  provider: 'OpenAI', source: OPENAI_SRC, checked: PRICES_CHECKED,
  cacheWrite5m: null, cacheWrite1h: null, ...m
})

// OpenAI long-context tier applies above 272K input tokens.
const OAI_LONG = 272000

export const MODELS = [
  anthropic({ id: 'claude-fable-5-2', label: 'Claude Fable 5.2', aliases: [], input: 8, output: 40, cachedInput: 0.2 }),
  anthropic({ id: 'claude-opus-5-5', label: 'Claude Opus 5.5', aliases: [], input: 4, output: 20, cachedInput: 0.2 }),
  anthropic({ id: 'claude-sonnet-5-5', label: 'Claude Sonnet 5.5', aliases: [], input: 2, output: 10, cachedInput: 0.1 }),
  anthropic({
    id: 'claude-haiku-5-5', label: 'Claude Haiku 5.5', aliases: [], input: 0.1, output: 0.5, cachedInput: 0.01,
    // Prompt length counts all input tokens, including cache reads and writes.
    longContext: { threshold: 100000, input: 0.5, output: 2.5, cachedInput: 0.05 }
  }),

  openai({ id: 'gpt-6-2-astra', label: 'GPT-6.2 Astra', aliases: ['gpt-6.2-astra'], input: 8, output: 40, cachedInput: 0.4, longContext: { threshold: OAI_LONG, input: 16, output: 60, cachedInput: 0.8 } }),
  openai({ id: 'gpt-6-astra', label: 'GPT-6 Astra', aliases: [], input: 10, output: 50, cachedInput: 1, longContext: { threshold: OAI_LONG, input: 20, output: 75, cachedInput: 2 } }),
  openai({ id: 'gpt-6-2-sol', label: 'GPT-6.2 Sol', aliases: ['gpt-6.2-sol'], input: 2, output: 10, cachedInput: 0.1, longContext: { threshold: OAI_LONG, input: 4, output: 15, cachedInput: 0.2 } }),
  openai({ id: 'gpt-6-1-sol', label: 'GPT-6.1 Sol', aliases: ['gpt-6.1-sol'], input: 2, output: 10, cachedInput: 0.1, longContext: { threshold: OAI_LONG, input: 4, output: 15, cachedInput: 0.2 } }),
  openai({ id: 'gpt-6-sol', label: 'GPT-6 Sol', aliases: [], input: 2, output: 10, cachedInput: 0.2, longContext: { threshold: OAI_LONG, input: 4, output: 15, cachedInput: 0.4 } }),
  openai({ id: 'gpt-6-1-terra', label: 'GPT-6.1 Terra', aliases: ['gpt-6.1-terra'], input: 1, output: 5, cachedInput: 0.05, longContext: { threshold: OAI_LONG, input: 2, output: 7.5, cachedInput: 0.1 } }),
  openai({ id: 'gpt-6-luna', label: 'GPT-6 Luna', aliases: [], input: 0.1, output: 0.5, cachedInput: 0.01, longContext: { threshold: OAI_LONG, input: 0.2, output: 0.75, cachedInput: 0.02 } }),
  openai({ id: 'gpt-4o', label: 'GPT-4o', aliases: [], input: 2.5, output: 10, cachedInput: 1.25, tokenizer: 'o200k' }),
  openai({ id: 'gpt-4o-mini', label: 'GPT-4o mini', aliases: [], input: 0.15, output: 0.6, cachedInput: 0.075, tokenizer: 'o200k' })
]

export const CUSTOM_MODEL_ID = 'custom'

// Build a one-off model from user-entered prices (for anything not in the catalog).
export function makeCustomModel({ label, input, output, cachedInput }) {
  return {
    id: CUSTOM_MODEL_ID,
    label: label || 'Custom model',
    provider: 'Custom',
    aliases: [],
    input: Number(input) || 0,
    output: Number(output) || 0,
    cachedInput: cachedInput === '' || cachedInput == null ? null : Number(cachedInput),
    cacheWrite5m: null,
    cacheWrite1h: null,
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

// Strict match only. A near-miss (for example a different model that shares a prefix)
// would be priced wrongly, so anything not matched exactly returns null and the caller
// flags the row instead of guessing.
export function findModel(name, models = MODELS) {
  const n = normalizeModelName(name)
  if (!n) return null
  return models.find(m => [m.id, ...m.aliases].some(a => normalizeModelName(a) === n)) || null
}
