// Exact cost arithmetic on published prices. No estimates in this file.
//
// Token fields (all counts, not thousands):
//   input        uncached input tokens
//   output       output tokens (reasoning tokens are billed as output and are included here)
//   cached       cache-read tokens (billed at the cached rate; at the input rate if the model has none)
//   cacheWrite   5-minute cache-creation tokens (Anthropic)
//   cacheWrite1h 1-hour cache-creation tokens (Anthropic)

export const PRICE_MODES = {
  standard: { label: 'Standard', multiplier: 1 },
  batch: { label: 'Batch API (50% off)', multiplier: 0.5 },
  us_only: { label: 'US-only inference (+10%)', multiplier: 1.1 }
}

export function promptTokens({ input = 0, cached = 0, cacheWrite = 0, cacheWrite1h = 0 }) {
  return input + cached + cacheWrite + cacheWrite1h
}

export function costUSD(model, tokens, mode = 'standard') {
  const { input = 0, output = 0, cached = 0, cacheWrite = 0, cacheWrite1h = 0 } = tokens

  const lc = model.longContext
  const useLong = lc && promptTokens(tokens) > lc.threshold
  const pIn = useLong ? lc.input : model.input
  const pOut = useLong ? lc.output : model.output
  const pCached = (useLong ? lc.cachedInput : model.cachedInput) ?? pIn
  const pWrite5m = pIn * (model.cacheWrite5m ?? 1)
  const pWrite1h = pIn * (model.cacheWrite1h ?? model.cacheWrite5m ?? 1)

  const base =
    (input * pIn + output * pOut + cached * pCached + cacheWrite * pWrite5m + cacheWrite1h * pWrite1h) / 1e6

  return base * (PRICE_MODES[mode]?.multiplier ?? 1)
}

// Cost and token total for one run of tokens on one model.
export function computeRun(model, tokens, mode = 'standard') {
  return {
    costUsd: costUSD(model, tokens, mode),
    totalTokens:
      (tokens.input || 0) + (tokens.output || 0) + (tokens.cached || 0) +
      (tokens.cacheWrite || 0) + (tokens.cacheWrite1h || 0)
  }
}
