import { useState } from 'react'
import { computeRun } from '../utils/impact'
import { ArrowDown } from 'lucide-react'

const fmtUsd = n => (n < 0.01 ? `$${n.toFixed(6)}` : `$${n.toFixed(4)}`)

// Same tokens, every catalog model. Cost is exact; energy is the estimate (mid value).
export default function ComparisonTable({ models, tokens, current, gridKey, isLoggedIn, onSignIn, onLogSwitch }) {
  const [logged, setLogged] = useState({})

  const rows = models
    .map(m => ({ model: m, run: computeRun(m, tokens, gridKey) }))
    .sort((a, b) => a.run.costUsd - b.run.costUsd)

  const currentRun = computeRun(current, tokens, gridKey)

  return (
    <div className="bg-forest border border-forest-light rounded-xl p-6">
      <div className="text-[10px] text-gray-500 font-mono tracking-widest uppercase mb-1">
        Same tokens on every model
      </div>
      <p className="text-[10px] text-gray-600 font-mono mb-4">
        Cost is exact for the token counts above. Energy is an estimate. Cheaper or lower-energy does not mean equal quality: check the model suits your task.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-xs font-mono">
          <thead>
            <tr className="text-gray-500 text-[10px] uppercase tracking-widest text-left">
              <th className="py-2 pr-4">Model</th>
              <th className="py-2 pr-4">Cost</th>
              <th className="py-2 pr-4">Energy (est.)</th>
              <th className="py-2 pr-4">vs current</th>
              <th className="py-2" />
            </tr>
          </thead>
          <tbody>
            {rows.map(({ model, run }) => {
              const isCurrent = model.id === current.id
              const costDiff = currentRun.costUsd - run.costUsd
              const pct = currentRun.costUsd > 0 ? (costDiff / currentRun.costUsd) * 100 : 0
              const cheaper = costDiff > 0
              return (
                <tr key={model.id} className={`border-t border-forest-lighter ${isCurrent ? 'text-acid' : 'text-gray-300'}`}>
                  <td className="py-2 pr-4">
                    {model.label}
                    <span className="text-gray-600"> · {model.provider}</span>
                  </td>
                  <td className="py-2 pr-4">{fmtUsd(run.costUsd)}</td>
                  <td className="py-2 pr-4">{run.energyWh.mid.toFixed(3)} Wh</td>
                  <td className="py-2 pr-4">
                    {isCurrent ? 'current' : cheaper ? (
                      <span className="inline-flex items-center text-acid"><ArrowDown className="w-3 h-3 mr-1" />{pct.toFixed(0)}% cheaper</span>
                    ) : (
                      <span className="text-gray-500">{Math.abs(pct).toFixed(0)}% pricier</span>
                    )}
                  </td>
                  <td className="py-2 text-right">
                    {!isCurrent && cheaper && (
                      isLoggedIn ? (
                        <button
                          disabled={logged[model.id]}
                          onClick={() => { setLogged(l => ({ ...l, [model.id]: true })); onLogSwitch(model, run, currentRun) }}
                          className="text-[10px] uppercase tracking-widest border border-forest-lighter px-2 py-1 rounded hover:border-acid hover:text-acid disabled:opacity-50"
                        >
                          {logged[model.id] ? 'Logged' : 'Log switch'}
                        </button>
                      ) : (
                        <button onClick={onSignIn} className="text-[10px] uppercase tracking-widest text-gray-500 hover:text-acid">Sign in to log</button>
                      )
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
