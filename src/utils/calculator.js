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

export function calculateCost(tokenCount, model) {
  if (!model) return { cost_usd: 0, energy_kwh: 0, co2_grams: 0, water_ml: 0 }
  const multiplier = tokenCount / 1000
  return {
    cost_usd: multiplier * model.cost_per_1k_tokens,
    energy_kwh: multiplier * model.energy_kwh,
    co2_grams: multiplier * model.co2_grams,
    water_ml: multiplier * model.water_ml
  }
}
