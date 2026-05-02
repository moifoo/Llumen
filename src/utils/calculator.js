export function calculateEfficiencyScore(model, taskType) {
  if (!model) return 0
  const maxCo2 = 15.38 // o1 is the highest
  const base = (1 - model.co2_grams / maxCo2) * 100

  const taskTierMap = {
    simple_qa: 'lightweight',
    summarization: 'lightweight',
    coding: 'mid',
    creative: 'mid',
    reasoning: 'mid',
    other: 'mid'
  }

  const requiredTier = taskTierMap[taskType] || 'mid'
  const tierRank = { lightweight: 0, mid: 1, heavy: 2 }
  const modelRank = tierRank[model.capability_tier]
  const requiredRank = tierRank[requiredTier]

  let modifier = 1
  if (modelRank > requiredRank) modifier = 0.3  // overkill
  if (modelRank < requiredRank) modifier = 0.7  // underpowered

  return Math.min(100, Math.max(0, Math.round(base * modifier)))
}

export const OUTPUT_MULTIPLIERS = {
  simple_qa: 1.5,
  summarization: 0.5,
  coding: 3.0,
  creative: 4.0,
  reasoning: 2.5,
  other: 2.0
}

export function estimateOutputTokens(inputTokens, taskType) {
  const multiplier = OUTPUT_MULTIPLIERS[taskType] || 2.0
  return Math.ceil(inputTokens * multiplier)
}

export function calculateCost(inputTokens, model, taskType) {
  if (!model) return { cost_usd: 0, energy_kwh: 0, co2_grams: 0, water_ml: 0, estimatedOutputTokens: 0, totalTokens: 0 }
  
  const estimatedOutputTokens = estimateOutputTokens(inputTokens, taskType)
  const totalTokens = inputTokens + estimatedOutputTokens
  const multiplier = totalTokens / 1000

  const cost = (inputTokens / 1000 * model.cost_per_1k_input) + (estimatedOutputTokens / 1000 * model.cost_per_1k_output)

  return {
    cost_usd: cost,
    energy_kwh: multiplier * model.energy_kwh,
    co2_grams: multiplier * model.co2_grams,
    water_ml: multiplier * model.water_ml,
    estimatedOutputTokens,
    totalTokens
  }
}
