import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { MODELS, CUSTOM_MODEL_ID, makeCustomModel, PRICES_CHECKED } from '../utils/models'
import { classifyPrompt } from '../utils/classifier'
import { countTokens } from '../utils/tokenizer'
import { parseUsage } from '../utils/usageImport'
import { computeRun, efficiencyScore, GRID, CLASS_MULTIPLIER, ENERGY_SOURCES } from '../utils/impact'
import { getEnergyEquivalent, getCo2Equivalent, getWaterEquivalent } from '../utils/equivalents'
import { useAuth } from '../context/AuthContext'
import EfficiencyBadge from './EfficiencyBadge'
import ComparisonTable from './ComparisonTable'
import { Zap, Droplets, Cloud, DollarSign, Save, Loader2 } from 'lucide-react'

const inputCls = 'w-full bg-forest-light border border-forest-lighter rounded-lg p-3 text-white font-mono text-xs focus:outline-none focus:border-acid transition-colors'
const labelCls = 'block text-[10px] uppercase tracking-widest text-gray-500 mb-2 font-mono'

const sum = (rows, key) => rows.reduce((a, r) => a + (r[key] || 0), 0)
const fmtRange = (v, digits) => `${v.low.toFixed(digits)} – ${v.high.toFixed(digits)}`

export default function PromptCalculator() {
  const { user, openAuthModal } = useAuth()

  const [tab, setTab] = useState('estimate')
  const [gridKey, setGridKey] = useState('location')
  const [modelId, setModelId] = useState(MODELS[1].id)
  const [custom, setCustom] = useState({ label: '', input: '', output: '', energyClass: 'mid' })

  // estimate tab
  const [prompt, setPrompt] = useState('')
  const [expectedOutput, setExpectedOutput] = useState(500)

  // usage tab
  const [usageText, setUsageText] = useState('')

  const [results, setResults] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)

  const customModel = makeCustomModel(custom)
  const catalog = modelId === CUSTOM_MODEL_ID ? [...MODELS, customModel] : MODELS
  const selected = modelId === CUSTOM_MODEL_ID ? customModel : MODELS.find(m => m.id === modelId)

  const reset = () => { setResults(null); setError(''); setSaveSuccess(false) }

  const finish = (source, rows, extra) => {
    const withRuns = rows.map(r => ({
      ...r,
      run: computeRun(r.model, r, gridKey)
    }))
    const tokens = {
      input: sum(rows, 'input'),
      output: sum(rows, 'output'),
      cached: sum(rows, 'cached'),
      cacheWrite: sum(rows, 'cacheWrite')
    }
    // Model that handled the most tokens is "current" for comparison and switch logging.
    const byModel = {}
    withRuns.forEach(r => { byModel[r.model.id] = (byModel[r.model.id] || 0) + r.run.totalTokens })
    const mainId = Object.keys(byModel).sort((a, b) => byModel[b] - byModel[a])[0]
    const main = withRuns.find(r => r.model.id === mainId).model

    setResults({
      source,
      rows: withRuns,
      tokens,
      main,
      costUsd: withRuns.reduce((a, r) => a + r.run.costUsd, 0),
      energyWh: ['mid', 'low', 'high'].reduce((o, k) => ({ ...o, [k]: withRuns.reduce((a, r) => a + r.run.energyWh[k], 0) }), {}),
      co2Grams: ['mid', 'low', 'high'].reduce((o, k) => ({ ...o, [k]: withRuns.reduce((a, r) => a + r.run.co2Grams[k], 0) }), {}),
      waterMl: ['mid', 'low', 'high'].reduce((o, k) => ({ ...o, [k]: withRuns.reduce((a, r) => a + r.run.waterMl[k], 0) }), {}),
      ...extra
    })
  }

  const handleEstimate = async () => {
    if (!prompt.trim()) return
    reset()
    setBusy(true)
    try {
      const { tokens, method } = await countTokens(prompt, selected)
      finish('estimate', [{
        model: selected, assumedModel: false,
        input: tokens, output: Math.max(0, Number(expectedOutput) || 0), cached: 0, cacheWrite: 0
      }], { tokenMethod: method, promptText: prompt, taskType: classifyPrompt(prompt) })
    } catch (e) {
      setError('Could not calculate: ' + e.message)
    } finally {
      setBusy(false)
    }
  }

  const handleUsage = () => {
    reset()
    const { rows, errors } = parseUsage(usageText, selected, catalog)
    if (rows.length === 0) { setError(errors.join(' ')); return }
    finish('usage', rows, {
      tokenMethod: 'Exact: token counts from the API usage data you provided',
      promptText: null,
      taskType: 'other',
      warnings: errors,
      assumedCount: rows.filter(r => r.assumedModel).length
    })
  }

  const handleFile = async e => {
    const file = e.target.files?.[0]
    if (!file) return
    setUsageText(await file.text())
    e.target.value = ''
  }

  const handleSave = async () => {
    if (!user || !results) return
    setIsSaving(true)
    try {
      const records = results.rows.map(r => ({
        user_id: user.id,
        prompt_text: results.source === 'estimate' ? results.promptText : `[API usage import] ${r.model.label}`,
        model_used: r.model.label,
        token_count: r.run.totalTokens,
        input_tokens: r.input + r.cached + r.cacheWrite,
        output_tokens: r.output,
        token_method: results.source === 'usage' ? 'api_usage' : 'estimate',
        data_source: results.source,
        efficiency_score: efficiencyScore(r.model),
        task_type: results.taskType,
        cost_usd: r.run.costUsd,
        energy_kwh: r.run.energyWh.mid / 1000,
        co2_grams: r.run.co2Grams.mid,
        water_ml: r.run.waterMl.mid
      }))
      const { error } = await supabase.from('prompt_logs').insert(records)
      if (error) throw error
      setSaveSuccess(true)
    } catch (err) {
      console.error('Error saving log:', err)
      alert('Could not save to history. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleLogSwitch = async (toModel, toRun, fromRun) => {
    if (!user || !results) return
    const { error } = await supabase.from('model_switches').insert({
      user_id: user.id,
      original_model: results.main.label,
      switched_to_model: toModel.label,
      token_count: fromRun.totalTokens,
      cost_saved_usd: Math.max(0, fromRun.costUsd - toRun.costUsd),
      energy_saved_kwh: Math.max(0, fromRun.energyWh.mid - toRun.energyWh.mid) / 1000,
      co2_saved_grams: Math.max(0, fromRun.co2Grams.mid - toRun.co2Grams.mid),
      water_saved_ml: Math.max(0, fromRun.waterMl.mid - toRun.waterMl.mid)
    })
    if (error) { console.error('Error saving switch:', error); alert('Could not log the switch.') }
  }

  const tabBtn = id => `px-4 py-2 text-[10px] font-mono uppercase tracking-widest border-b-2 transition-colors ${
    tab === id ? 'border-acid text-acid' : 'border-transparent text-gray-500 hover:text-white'
  }`

  return (
    <div className="w-full max-w-4xl mx-auto space-y-8">
      <div className="bg-forest border border-forest-light rounded-2xl p-6">
        <div className="flex space-x-2 border-b border-forest-light mb-6">
          <button className={tabBtn('estimate')} onClick={() => { setTab('estimate'); reset() }}>Estimate a prompt</button>
          <button className={tabBtn('usage')} onClick={() => { setTab('usage'); reset() }}>Real usage (exact)</button>
        </div>

        {tab === 'estimate' ? (
          <>
            <label className={labelCls}>Enter your prompt</label>
            <textarea
              className={`${inputCls} h-32 p-4 text-sm resize-y mb-4`}
              placeholder="Paste the prompt you want to measure..."
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
            />
          </>
        ) : (
          <>
            <label className={labelCls}>Paste API usage (JSON) or CSV</label>
            <textarea
              className={`${inputCls} h-40 p-4 resize-y mb-2`}
              placeholder={'JSON: an API response or array of them, e.g.\n{"model":"claude-sonnet-5-5","usage":{"input_tokens":1200,"output_tokens":450}}\n\nCSV: model,input_tokens,output_tokens,cached_tokens'}
              value={usageText}
              onChange={e => setUsageText(e.target.value)}
            />
            <div className="flex items-center justify-between mb-4 text-[10px] font-mono text-gray-500">
              <span>Cached tokens and Anthropic cache reads/writes are priced correctly.</span>
              <label className="cursor-pointer hover:text-acid uppercase tracking-widest">
                Upload file
                <input type="file" accept=".json,.csv,.txt" className="hidden" onChange={handleFile} />
              </label>
            </div>
          </>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
          <div>
            <label className={labelCls}>{tab === 'usage' ? 'Model if a row has none' : 'Model'}</label>
            <select className={`${inputCls} appearance-none`} value={modelId} onChange={e => setModelId(e.target.value)}>
              {['Anthropic', 'OpenAI'].map(p => (
                <optgroup key={p} label={p}>
                  {MODELS.filter(m => m.provider === p).map(m => <option key={m.id} value={m.id}>{m.label}</option>)}
                </optgroup>
              ))}
              <option value={CUSTOM_MODEL_ID}>Custom model (enter prices)…</option>
            </select>
          </div>
          {tab === 'estimate' && (
            <div>
              <label className={labelCls}>Expected response (tokens)</label>
              <input type="number" min="0" className={inputCls} value={expectedOutput} onChange={e => setExpectedOutput(e.target.value)} />
            </div>
          )}
          <div>
            <label className={labelCls}>Carbon accounting</label>
            <select className={`${inputCls} appearance-none`} value={gridKey} onChange={e => setGridKey(e.target.value)}>
              {Object.entries(GRID).map(([k, g]) => <option key={k} value={k}>{g.label}</option>)}
            </select>
          </div>
        </div>

        {modelId === CUSTOM_MODEL_ID && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4 p-4 bg-forest-light border border-forest-lighter rounded-lg">
            <div><label className={labelCls}>Name</label><input className={inputCls} value={custom.label} onChange={e => setCustom({ ...custom, label: e.target.value })} /></div>
            <div><label className={labelCls}>$ / 1M input</label><input type="number" min="0" step="any" className={inputCls} value={custom.input} onChange={e => setCustom({ ...custom, input: e.target.value })} /></div>
            <div><label className={labelCls}>$ / 1M output</label><input type="number" min="0" step="any" className={inputCls} value={custom.output} onChange={e => setCustom({ ...custom, output: e.target.value })} /></div>
            <div>
              <label className={labelCls}>Size class</label>
              <select className={`${inputCls} appearance-none`} value={custom.energyClass} onChange={e => setCustom({ ...custom, energyClass: e.target.value })}>
                <option value="small">Small</option><option value="mid">Mid</option><option value="large">Large</option>
              </select>
            </div>
          </div>
        )}

        <button
          onClick={tab === 'estimate' ? handleEstimate : handleUsage}
          disabled={busy || (tab === 'estimate' ? !prompt.trim() : !usageText.trim())}
          className="bg-acid hover:bg-acid-dark text-forest font-bold py-3 px-6 rounded-lg transition-colors flex items-center justify-center disabled:opacity-50 text-xs tracking-widest uppercase font-mono"
        >
          {busy && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
          {tab === 'estimate' ? 'Calculate' : 'Calculate from usage'}
        </button>
        {error && <p className="mt-4 text-xs font-mono text-red-400">{error}</p>}
      </div>

      {results && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono text-gray-400">
            <span>
              {results.tokens.input.toLocaleString()} input
              {results.tokens.cached > 0 && ` + ${results.tokens.cached.toLocaleString()} cached`}
              {results.tokens.cacheWrite > 0 && ` + ${results.tokens.cacheWrite.toLocaleString()} cache-write`}
              {' + '}{results.tokens.output.toLocaleString()} output tokens
              {results.rows.length > 1 && ` across ${results.rows.length} calls`}
            </span>
            <span>•</span>
            <span className={`px-2 py-0.5 rounded border ${results.source === 'usage' ? 'border-acid text-acid' : 'border-forest-lighter'}`}>
              {results.tokenMethod}
            </span>
          </div>

          {results.assumedCount > 0 && (
            <p className="text-[10px] font-mono text-amber-400">
              {results.assumedCount} row(s) had no recognised model, so {selected.label} was assumed for them.
            </p>
          )}
          {results.warnings?.length > 0 && (
            <p className="text-[10px] font-mono text-amber-400">{results.warnings.join(' ')}</p>
          )}

          <EfficiencyBadge score={efficiencyScore(results.main)} />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Metric icon={DollarSign} label="API cost (exact)" value={`$${results.costUsd < 0.01 ? results.costUsd.toFixed(6) : results.costUsd.toFixed(4)}`} sub="from listed prices" />
            <Metric icon={Zap} label="Energy (estimate)" value={`${results.energyWh.mid.toFixed(3)} Wh`} sub={`range ${fmtRange(results.energyWh, 3)} Wh`} extra={getEnergyEquivalent(results.energyWh.mid / 1000)} />
            <Metric icon={Cloud} label="CO₂ (estimate)" value={`${results.co2Grams.mid.toFixed(3)} g`} sub={`range ${fmtRange(results.co2Grams, 3)} g`} extra={getCo2Equivalent(results.co2Grams.mid)} />
            <Metric icon={Droplets} label="Water (estimate)" value={`${results.waterMl.mid.toFixed(3)} mL`} sub={`range ${fmtRange(results.waterMl, 3)} mL`} extra={getWaterEquivalent(results.waterMl.mid)} />
          </div>

          <ComparisonTable
            models={catalog}
            tokens={results.tokens}
            current={results.main}
            gridKey={gridKey}
            isLoggedIn={!!user}
            onSignIn={() => openAuthModal('login')}
            onLogSwitch={handleLogSwitch}
          />

          <details className="bg-forest border border-forest-light rounded-xl p-6 text-[11px] font-mono text-gray-400 leading-relaxed">
            <summary className="cursor-pointer text-gray-300 uppercase tracking-widest text-[10px]">How these numbers are calculated</summary>
            <div className="mt-4 space-y-3">
              <p><span className="text-white">Cost</span> is exact: tokens × the listed per-million price (checked {PRICES_CHECKED}; prices change, so confirm on the provider's pricing page). Cache and long-context rates are applied where known.</p>
              <p><span className="text-white">Energy</span> is an estimate, not a measurement. No provider has published per-model energy for these models. It is anchored to published figures for a typical text query (about 0.3 Wh): Google measured 0.24 Wh for a median Gemini prompt, Epoch AI estimates about 0.3 Wh for GPT-4o, and Microsoft Research models a median of 0.31 Wh (interquartile range 0.16–0.60). The range shown is that interquartile spread.</p>
              <p>Each model is assigned a size class (small ×{CLASS_MULTIPLIER.small}, mid ×{CLASS_MULTIPLIER.mid}, large ×{CLASS_MULTIPLIER.large}). That class is an assumption, so treat differences between models as indicative only. The model is linear in prompt length and under-estimates very long prompts (Epoch estimates about 40 Wh at 100k input tokens). Reasoning tokens count as output, so they are only captured exactly when you import real usage.</p>
              <p><span className="text-white">CO₂ and water</span> use Google's reported ratios (0.09 g location-based or 0.03 g market-based CO₂ and 0.26 mL water per 0.24 Wh). Real values vary by data center and grid.</p>
              <p className="text-gray-500">Sources:{' '}
                {ENERGY_SOURCES.map((s, i) => (
                  <span key={s.url}><a className="underline hover:text-acid" href={s.url} target="_blank" rel="noreferrer">{s.label}</a>{i < ENERGY_SOURCES.length - 1 ? '; ' : ''}</span>
                ))}
              </p>
            </div>
          </details>

          <div className="flex justify-end pt-2">
            {user ? (
              <button
                onClick={handleSave}
                disabled={isSaving || saveSuccess}
                className={`flex items-center px-4 py-2 rounded text-xs font-mono tracking-widest uppercase border transition-colors ${
                  saveSuccess ? 'border-acid text-acid bg-acid/10' : 'border-forest-light text-gray-400 hover:border-acid hover:text-acid'
                }`}
              >
                {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                {saveSuccess ? 'Saved' : results.rows.length > 1 ? `Save ${results.rows.length} calls to History` : 'Save to History'}
              </button>
            ) : (
              <button onClick={() => openAuthModal('login')} className="flex items-center px-4 py-2 rounded text-xs font-mono tracking-widest uppercase border border-forest-light text-gray-400 hover:border-acid hover:text-acid transition-colors">
                Sign in to save
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function Metric({ icon: Icon, label, value, sub, extra }) {
  return (
    <div className="bg-forest border border-forest-light p-4 rounded-xl flex items-start space-x-4">
      <div className="p-2 bg-acid/10 rounded-lg"><Icon className="w-5 h-5 text-acid" /></div>
      <div>
        <div className="text-[10px] text-gray-500 font-mono tracking-widest uppercase mb-1">{label}</div>
        <div className="text-xl font-bebas tracking-wide text-white">{value}</div>
        <div className="text-[10px] text-gray-600 font-mono mt-1">{sub}</div>
        {extra && <div className="text-[10px] text-gray-600 font-mono mt-1">{extra}</div>}
      </div>
    </div>
  )
}
