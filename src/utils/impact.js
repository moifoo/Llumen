// Cost and environmental impact for a given token count.
//
// COST is exact arithmetic on published prices.
//
// ENERGY is an ESTIMATE. The model is deliberately simple and every number is traceable:
//
//   energy (Wh) = classMultiplier * (IN_WH_PER_TOKEN * inputTokens + OUT_WH_PER_TOKEN * outputTokens)
//
// Anchor: published estimates put a typical frontier-model text query (~500 output tokens)
// at roughly 0.3 Wh:
//   - Epoch AI, GPT-4o estimate: ~0.3 Wh (assumes ~500 output tokens)
//   - Google, median Gemini Apps text prompt: 0.24 Wh (arXiv 2508.15734)
//   - Microsoft Research 2026 modelling: median 0.31 Wh, interquartile range 0.16-0.60 Wh
// Epoch also estimates that a 10,000-token input pushes a GPT-4o interaction to ~2.5 Wh.
//
// With IN = 0.0002 and OUT = 0.0004 Wh/token and a class multiplier of 1:
//   500 in + 500 out   -> 0.30 Wh  (matches the ~0.3 Wh anchor)
//   10,000 in + 500 out -> 2.20 Wh (Epoch: ~2.5 Wh)
// Known limit: this is linear in input length. Epoch's estimate grows faster than linearly
// (about 40 Wh at 100k input tokens), so very long prompts are UNDER-estimated here.
//
// Reasoning/"thinking" tokens are billed as output tokens, so they are counted in
// outputTokens when you import real usage. A short estimate with a small expected output
// will under-count a reasoning model.

export const IN_WH_PER_TOKEN = 0.0002
export const OUT_WH_PER_TOKEN = 0.0004

// ASSUMPTION, not a measurement: relative energy per token by model size class.
// Replace these when a provider publishes per-model numbers.
export const CLASS_MULTIPLIER = { small: 0.25, mid: 1, large: 2 }

// Uncertainty band from the Microsoft Research interquartile range (0.16 and 0.60 around 0.31).
export const RANGE = { low: 0.16 / 0.31, high: 0.6 / 0.31 }

// Carbon and water are derived from Google's published per-prompt figures
// (0.24 Wh, 0.03 gCO2e market-based or 0.09 gCO2e location-based, 0.26 mL water).
export const GRID = {
  location: {
    label: 'Location-based grid average',
    gPerWh: 0.09 / 0.24
  },
  market: {
    label: 'Market-based (counts clean-energy purchases)',
    gPerWh: 0.03 / 0.24
  }
}
export const WATER_ML_PER_WH = 0.26 / 0.24

export const ENERGY_SOURCES = [
  { label: 'Google: measuring the environmental impact of AI inference (arXiv 2508.15734)', url: 'https://arxiv.org/abs/2508.15734' },
  { label: 'Epoch AI: how much energy does ChatGPT use?', url: 'https://epoch.ai/gradient-updates/how-much-energy-does-chatgpt-use' },
  { label: 'Microsoft Research: energy use of AI inference and test-time scaling', url: 'https://www.microsoft.com/en-us/research/?p=1170806' }
]

export function energyWh(model, inputTokens, outputTokens) {
  const mult = CLASS_MULTIPLIER[model.energyClass] ?? 1
  const mid = mult * (IN_WH_PER_TOKEN * inputTokens + OUT_WH_PER_TOKEN * outputTokens)
  return { mid, low: mid * RANGE.low, high: mid * RANGE.high }
}

// Exact USD cost. Token fields:
//   input       uncached input tokens
//   output      output tokens (including any reasoning tokens)
//   cached      cache-read input tokens (billed at the cached rate when known, else the input rate)
//   cacheWrite  cache-creation tokens (Anthropic style)
export function costUSD(model, { input = 0, output = 0, cached = 0, cacheWrite = 0 }) {
  let pIn = model.input
  let pOut = model.output
  const promptTokens = input + cached + cacheWrite
  if (model.longContext && promptTokens > model.longContext.threshold) {
    pIn = model.longContext.input
    pOut = model.longContext.output
  }
  const pCached = model.cachedInput != null ? model.cachedInput : pIn
  const pWrite = pIn * (model.cacheWriteMultiplier || 1)
  return (input * pIn + output * pOut + cached * pCached + cacheWrite * pWrite) / 1e6
}

// Everything for one run of tokens on one model.
export function computeRun(model, tokens, gridKey = 'location') {
  const { input = 0, output = 0, cached = 0, cacheWrite = 0 } = tokens
  // Cache reads skip most of the prefill work, so only uncached input counts toward energy.
  const e = energyWh(model, input + cacheWrite, output)
  const g = GRID[gridKey]?.gPerWh ?? GRID.location.gPerWh
  return {
    costUsd: costUSD(model, tokens),
    energyWh: e,
    co2Grams: { mid: e.mid * g, low: e.low * g, high: e.high * g },
    waterMl: { mid: e.mid * WATER_ML_PER_WH, low: e.low * WATER_ML_PER_WH, high: e.high * WATER_ML_PER_WH },
    totalTokens: input + output + cached + cacheWrite
  }
}

// 0-100: how much less energy this run uses than the same tokens on the most
// energy-intensive size class. Relative, not absolute.
export function efficiencyScore(model) {
  const max = Math.max(...Object.values(CLASS_MULTIPLIER))
  const mult = CLASS_MULTIPLIER[model.energyClass] ?? 1
  return Math.round((1 - mult / max) * 100)
}
