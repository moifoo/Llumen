export function getEnergyEquivalent(kwh) {
  if (kwh <= 0) return null
  
  const wh = kwh * 1000 // convert to watt-hours
  
  if (wh < 0.001) return 'less than a LED bulb flicker'
  if (wh < 0.01) return `powers a LED bulb for ${(wh / 0.1 * 60).toFixed(0)} seconds`
  if (wh < 1) return `powers a LED bulb for ${(wh / 0.1 * 60).toFixed(0)} minutes`
  if (wh < 10) return `${(kwh * 8.5).toFixed(1)}% of a phone charge`
  if (wh < 100) return `charges a phone ${(kwh * 8.5).toFixed(1)} times`
  return `powers a laptop for ${(kwh / 0.05).toFixed(0)} hours`
}

export function getCo2Equivalent(grams) {
  if (grams <= 0) return null
  
  if (grams < 0.1) return 'less than a single breath'
  if (grams < 1) return `like ${(grams * 5).toFixed(0)} seconds of driving`
  if (grams < 10) return `like driving ${(grams * 0.006 * 1000).toFixed(0)}m by car`
  if (grams < 100) return `like driving ${(grams * 0.006).toFixed(2)}km by car`
  if (grams < 1000) return `= ${(grams / 21).toFixed(1)} Google searches`
  return `like driving ${(grams * 0.006).toFixed(1)}km by car`
}

export function getWaterEquivalent(ml) {
  if (ml <= 0) return null
  
  if (ml < 0.1) return 'less than a raindrop'
  if (ml < 1) return `${(ml * 20).toFixed(0)} drops of water`
  if (ml < 50) return `${ml.toFixed(1)}ml — a small sip`
  if (ml < 250) return `${(ml / 250 * 100).toFixed(0)}% of a glass of water`
  if (ml < 500) return `~${(ml / 250).toFixed(1)} glasses of water`
  if (ml < 1000) return `~${(ml / 330).toFixed(1)} cans of water`
  return `${(ml / 1000).toFixed(2)} litres of water`
}