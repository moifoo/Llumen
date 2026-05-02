import { useState, useEffect } from 'react'
import { calculateROI } from '../utils/roi'

export default function ROICalculator({ currentModel, recommendedModel, tokenCount, taskType }) {
  const [monthlyQueries, setMonthlyQueries] = useState(1000)
  const [roi, setRoi] = useState({ monthlyCostCurrent: 0, monthlyCostRecommended: 0, monthlySaving: 0, annualSaving: 0, annualEnergySaved: 0, annualCo2Saved: 0 })

  useEffect(() => {
    if (currentModel && recommendedModel && tokenCount) {
      setRoi(calculateROI(currentModel, recommendedModel, tokenCount, monthlyQueries, taskType))
    }
  }, [currentModel, recommendedModel, tokenCount, monthlyQueries, taskType])

  if (!recommendedModel || !currentModel) return null

  if (currentModel.model === recommendedModel.model) {
    return (
      <div className="bg-forest border border-forest-lighter rounded-xl p-6">
        <h3 className="text-2xl font-bebas text-white mb-2 tracking-wide uppercase">Calculate Your Savings</h3>
        <p className="text-sm text-acid font-mono">You're already using the most efficient model for this task.</p>
      </div>
    )
  }

  return (
    <div className="bg-forest border border-forest-lighter rounded-xl p-6">
      <h3 className="text-2xl font-bebas text-white mb-2 tracking-wide uppercase">Calculate Your Savings</h3>
      <p className="text-xs text-gray-400 mb-6 font-mono tracking-wide">See the impact of switching if you run this prompt at scale.</p>
      
      <div className="mb-6">
        <label className="block text-[10px] text-gray-500 mb-2 font-mono tracking-widest uppercase">
          How many queries do you run per month?
        </label>
        <div className="flex items-center">
          <input
            type="number"
            min="1"
            className="bg-forest-light border border-forest-lighter rounded-lg p-3 text-white focus:outline-none focus:border-acid transition-colors w-full font-mono text-sm"
            value={monthlyQueries}
            onChange={(e) => setMonthlyQueries(Number(e.target.value) || 0)}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="bg-forest-light border border-forest-lighter rounded-lg p-4">
          <div className="text-[10px] text-gray-500 mb-1 font-mono tracking-widest uppercase">Cost (Current)</div>
          <div className="text-xl font-bebas text-white">${roi.monthlyCostCurrent?.toFixed(2)}</div>
        </div>
        <div className="bg-forest-light border border-forest-lighter rounded-lg p-4">
          <div className="text-[10px] text-gray-500 mb-1 font-mono tracking-widest uppercase">Cost (Recommended)</div>
          <div className="text-xl font-bebas text-white">${roi.monthlyCostRecommended?.toFixed(2)}</div>
        </div>
        <div className="bg-forest-light border border-forest-lighter rounded-lg p-4">
          <div className="text-[10px] text-gray-500 mb-1 font-mono tracking-widest uppercase">Monthly Saving</div>
          <div className="text-xl font-bebas text-acid">${roi.monthlySaving?.toFixed(2)}</div>
        </div>
        <div className="bg-forest-light border border-forest-lighter rounded-lg p-4">
          <div className="text-[10px] text-gray-500 mb-1 font-mono tracking-widest uppercase">Annual Saving</div>
          <div className="text-xl font-bebas text-acid">${roi.annualSaving?.toFixed(2)}</div>
        </div>
        <div className="bg-forest-light border border-forest-lighter rounded-lg p-4">
          <div className="text-[10px] text-gray-500 mb-1 font-mono tracking-widest uppercase">Annual CO₂ Avoided</div>
          <div className="text-xl font-bebas text-acid">
            {roi.annualCo2Saved > 1000 
              ? `${(roi.annualCo2Saved / 1000).toFixed(2)} kg` 
              : `${roi.annualCo2Saved?.toFixed(0)} g`}
          </div>
        </div>
        <div className="bg-forest-light border border-forest-lighter rounded-lg p-4">
          <div className="text-[10px] text-gray-500 mb-1 font-mono tracking-widest uppercase">Annual Energy Saved</div>
          <div className="text-xl font-bebas text-acid">
            {roi.annualEnergySaved?.toFixed(2)} kWh
          </div>
        </div>
      </div>
    </div>
  )
}
