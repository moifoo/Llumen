export function getEnergyEquivalent(kwh) {
  if (kwh <= 0) return '0 phone charges'
  // 1 kWh = ~8.5 smartphone charges
  const charges = kwh * 8.5
  if (charges < 0.1) return 'less than a sip of power'
  return `~${charges.toFixed(1)} phone charges`
}

export function getCo2Equivalent(grams) {
  if (grams <= 0) return '0m driven'
  // 1g CO2 = ~0.006 km driven
  const km = grams * 0.006
  if (km < 0.01) return 'less than a breath'
  if (km < 1) return `like driving ${(km * 1000).toFixed(0)}m`
  return `${km.toFixed(1)}km by car`
}

export function getWaterEquivalent(ml) {
  if (ml <= 0) return '0 glasses'
  // 250ml = one glass
  const glasses = ml / 250
  if (glasses < 0.05) return 'less than a sip'
  return `~${glasses.toFixed(1)} glasses of water`
}
