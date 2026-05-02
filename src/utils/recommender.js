import { OUTPUT_MULTIPLIERS } from './calculator'

export function recommendModel(taskType, currentModel, allModels) {
  if (!currentModel || !allModels || allModels.length === 0) return null

  const outMult = OUTPUT_MULTIPLIERS[taskType] || 2.0
  const getCost = (m) => m.cost_per_1k_input + (m.cost_per_1k_output * outMult)

  const taskTierMap = {
    simple_qa: 'lightweight',
    summarization: 'lightweight',
    coding: 'mid',
    creative: 'mid',
    reasoning: 'mid',
    other: 'mid'
  }

  const targetTier = taskTierMap[taskType] || 'mid'

  // Find the cheapest model in the target tier
  const eligibleModels = allModels.filter(m => m.capability_tier === targetTier)
  
  if (eligibleModels.length === 0) return null

  // Sort by cost, then by CO2
  eligibleModels.sort((a, b) => {
    const costA = getCost(a)
    const costB = getCost(b)
    if (costA !== costB) {
      return costA - costB
    }
    return a.co2_grams - b.co2_grams
  })

  let recommended = eligibleModels[0]

  // If current model is already the recommended tier or lower
  const tierRank = { lightweight: 0, mid: 1, heavy: 2 }
  if (tierRank[currentModel.capability_tier] <= tierRank[targetTier]) {
    // If current is cheaper, keep it. Otherwise still recommend the cheapest option in current tier or target tier
    // We'll stick to recommending the absolute cheapest in the target tier
    // But if current model is already the same or better in cost/co2, don't recommend a switch
    if (getCost(currentModel) <= getCost(recommended) && 
        currentModel.co2_grams <= recommended.co2_grams) {
      return null // No better recommendation
    }
  }

  if (recommended.model === currentModel.model) {
    return null
  }

  // Calculate savings per 1k tokens
  const currentCost = getCost(currentModel)
  const recommendedCost = getCost(recommended)

  const costSaved = currentCost - recommendedCost
  const co2Saved = currentModel.co2_grams - recommended.co2_grams
  const energySaved = currentModel.energy_kwh - recommended.energy_kwh

  const savingsPercent = currentCost > 0 
    ? Math.round((costSaved / currentCost) * 100) 
    : 0

  return {
    model: recommended,
    savingsPercent,
    costSaved,
    co2Saved,
    energySaved
  }
}
