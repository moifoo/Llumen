import { useState } from 'react'
import { CheckCircle2, ArrowRight } from 'lucide-react'

export default function RecommendedModel({ 
  recommendation, 
  onSwitch, 
  isLoggedIn, 
  onSignInClick 
}) {
  const [switched, setSwitched] = useState(false)

  if (!recommendation) return null

  const handleSwitch = () => {
    setSwitched(true)
    onSwitch(recommendation)
  }

  return (
    <div className="bg-forest border border-forest-lighter rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="text-[10px] text-gray-500 font-mono tracking-widest uppercase mb-1">Greener Alternative</div>
          <h3 className="text-xl font-bebas tracking-wide text-white">{recommendation.model.model}</h3>
          <p className="text-[10px] text-gray-400 font-mono tracking-widest uppercase">{recommendation.model.provider}</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-forest-light rounded-lg p-3 border border-forest-lighter">
          <div className="text-[10px] text-gray-500 font-mono tracking-widest uppercase mb-1">CO₂ Savings</div>
          <div className="text-lg font-bebas text-acid">{recommendation.savingsPercent}%</div>
        </div>
        <div className="bg-forest-light rounded-lg p-3 border border-forest-lighter">
          <div className="text-[10px] text-gray-500 font-mono tracking-widest uppercase mb-1">Cost Savings</div>
          <div className="text-lg font-bebas text-acid">
            {recommendation.costSaved > 0 ? ((recommendation.costSaved / (recommendation.costSaved + ((recommendation.model.cost_per_1k_input + recommendation.model.cost_per_1k_output) / 2 || 0.0001))) * 100).toFixed(0) : '0'}%
          </div>
        </div>
        <div className="bg-forest-light rounded-lg p-3 border border-forest-lighter">
          <div className="text-[10px] text-gray-500 font-mono tracking-widest uppercase mb-1">Energy Savings</div>
          <div className="text-lg font-bebas text-acid">
            {recommendation.energySaved > 0 ? ((recommendation.energySaved / (recommendation.energySaved + recommendation.model.energy_kwh)) * 100).toFixed(0) : '0'}%
          </div>
        </div>
      </div>

      <div className="mt-4">
        {isLoggedIn ? (
          <button
            onClick={handleSwitch}
            disabled={switched}
            className={`w-full font-bold py-3 px-6 rounded-lg transition-colors flex items-center justify-center text-xs tracking-widest uppercase font-mono disabled:opacity-50 ${
              switched ? 'bg-forest-light text-gray-400 border border-forest-lighter' : 'bg-acid hover:bg-acid-dark text-forest'
            }`}
          >
            {switched ? '✓ Switch logged' : 'I switched to this model ✓'}
          </button>
        ) : (
          <button
            onClick={onSignInClick}
            className="w-full bg-forest-light hover:bg-forest-lighter text-gray-300 font-bold py-3 px-6 rounded-lg transition-colors flex items-center justify-center text-xs tracking-widest uppercase font-mono border border-forest-lighter"
          >
            Sign in to track your switches
          </button>
        )}
      </div>

      {switched && (
        <div className="mt-4 bg-acid/10 border border-acid/30 rounded-lg p-4 flex items-center text-acid text-sm font-mono">
          <CheckCircle2 className="w-5 h-5 mr-3 flex-shrink-0" />
          <span>Nice. You just saved {recommendation.co2Saved.toFixed(2)}g CO₂ and ${recommendation.costSaved.toFixed(4)}.</span>
        </div>
      )}
    </div>
  )
}
