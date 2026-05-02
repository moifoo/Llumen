import { estimateOutputTokens } from './calculator'

export function calculateROI(currentModel, recommendedModel, inputTokens, monthlyQueries, taskType) {
  if (!currentModel || !recommendedModel || !monthlyQueries) {
    return { monthlySaving: 0, annualSaving: 0, annualEnergySaved: 0, annualCo2Saved: 0 }
  }

  const queries = parseInt(monthlyQueries) || 0
  const estimatedOutputTokens = estimateOutputTokens(inputTokens, taskType)
  const totalTokens = inputTokens + estimatedOutputTokens
  const multiplier = totalTokens / 1000

  const monthlyCostCurrent = ((inputTokens / 1000 * currentModel.cost_per_1k_input) + (estimatedOutputTokens / 1000 * currentModel.cost_per_1k_output)) * queries
  const monthlyCostRecommended = ((inputTokens / 1000 * recommendedModel.cost_per_1k_input) + (estimatedOutputTokens / 1000 * recommendedModel.cost_per_1k_output)) * queries
  
  const monthlyEnergyCurrent = currentModel.energy_kwh * multiplier * queries
  const monthlyEnergyRecommended = recommendedModel.energy_kwh * multiplier * queries

  const monthlyCo2Current = currentModel.co2_grams * multiplier * queries
  const monthlyCo2Recommended = recommendedModel.co2_grams * multiplier * queries

  const monthlySaving = Math.max(0, monthlyCostCurrent - monthlyCostRecommended)
  
  return {
    monthlyCostCurrent,
    monthlyCostRecommended,
    monthlySaving,
    annualSaving: monthlySaving * 12,
    annualEnergySaved: Math.max(0, (monthlyEnergyCurrent - monthlyEnergyRecommended) * 12),
    annualCo2Saved: Math.max(0, (monthlyCo2Current - monthlyCo2Recommended) * 12)
  }
}
