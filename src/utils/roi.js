export function calculateROI(currentModel, recommendedModel, tokenCount, monthlyQueries) {
  if (!currentModel || !recommendedModel || !monthlyQueries) {
    return { monthlySaving: 0, annualSaving: 0, annualEnergySaved: 0, annualCo2Saved: 0 }
  }

  const multiplier = tokenCount / 1000
  const queries = parseInt(monthlyQueries) || 0

  const monthlyCostCurrent = currentModel.cost_per_1k_tokens * multiplier * queries
  const monthlyCostRecommended = recommendedModel.cost_per_1k_tokens * multiplier * queries
  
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
