import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { MODELS, CUSTOM_MODEL_ID, makeCustomModel, PRICES_CHECKED } from '../utils/models'
import { countTokens } from '../utils/tokenizer'
import { parseUsage } from '../utils/usageImport'
import { computeRun, PRICE_MODES } from '../utils/cost'
import { useAuth } from '../context/AuthContext'
import ComparisonTable from './ComparisonTable'
import { DollarSign, Hash, ArrowDownToLine, ArrowUpFromLine, Save, Loader2 } from 'lucide-react'

const inputCls = 'w-full bg-forest-light border border-forest-lighter rounded-lg p-3 text-white font-mono text-xs focus:outline-none focus:border-acid transition-colors'
const labelCls = 'block text-[10px] uppercase tracking-widest text-gray-500 mb-2 font-mono'

const sum = (rows, key) => rows.reduce((a, r) => a + (r[key] || 0), 0)
const fmtUsd = n => (n < 0.01 ? `$${n.toFixed(6)}` : `$${n.toFixed(4)}`)
const fmtInt = n => Math.round(n).toLocaleString()

export default function PromptCalculator() {
  const { user, openAuthModal } = useAuth()

  const [tab, setTab] = useState('estimate')
  const [mode, setMode] = useState('standard')
  const [modelId, setModelId] = useState('claude-sonnet-5-5')
  const [custom, setCustom] = useState({ label: '', input: '', output: '', cachedInput: '' })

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
    const withRuns = rows.map(r => ({ ...r, run: computeRun(r.model, r, mode) }))
    const tokens = {
      input: sum(rows, 'input'),
      output: sum(rows, 'output'),
      cached: sum(rows, 'cached'),
      cacheWrite: sum(rows, 'cacheWrite'),
      cacheWrite1h: sum(rows, 'cacheWrite1h')
    }
    // The model that handled the most tokens is "current" for comparison and switch logging.
    const byModel = {}
    withRuns.forEach(r => { byModel[r.model.id] = (byModel[r.model.id] || 0) + r.run.totalTokens })
    const mainId = Object.keys(byModel).sort((a, b) => byModel[b] - byModel[a])[0]
    const main = withRuns.find(r => r.model.id === mainId).model

    setResults({
      source,
      rows: withRuns,
      tokens,
      main,
      mixedModels: Object.keys(byModel).length > 1,
      costUsd: withRuns.reduce((a, r) => a + r.run.costUsd, 0),
      ...extra
    })
  }

  const handleEstimate = async () => {
    if (!prompt.trim()) return
    reset()
    setBusy(true)
    try {
      const { tokens, method, exact } = await countTokens(prompt, selected)
      finish('estimate', [{
        model: selected, assumedModel: false,
        input: tokens, output: Math.max(0, Number(expectedOutput) || 0), cached: 0, cacheWrite: 0, cacheWrite1h: 0
      }], { tokenMethod: method, tokensExact: exact, promptText: prompt })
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
      tokensExact: true,
      promptText: null,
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
        input_tokens: r.input + r.cached + r.cacheWrite + r.cacheWrite1h,
        output_tokens: r.output,
        token_method: results.source === 'usage' ? 'api_usage' : (results.tokensExact ? 'tokenizer_exact' : 'tokenizer_approx'),
        data_source: results.source,
        cost_usd: r.run.costUsd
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
      cost_saved_usd: Math.max(0, fromRun.costUsd - toRun.costUsd)
    })
    if (error) { console.error('Error saving switch:', error); alert('Could not log the switch.') }
  }

  const tabBtn = id => `px-4 py-2 text-[10px] font-mono uppercase tracking-widest border-b-2 transition-colors ${
    tab === id ? 'border-acid text-acid' : 'border-transparent text-gray-500 hover:text-white'
  }`

  const costIsExact = results?.source === 'usage'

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
              placeholder="Paste the prompt you want to price..."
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
              <span>Cached tokens and Anthropic cache reads and writes are priced correctly.</span>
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
            <label className={labelCls}>Pricing mode</label>
            <select className={`${inputCls} appearance-none`} value={mode} onChange={e => setMode(e.target.value)}>
              {Object.entries(PRICE_MODES).map(([k, m]) => <option key={k} value={k}>{m.label}</option>)}
            </select>
          </div>
        </div>

        {modelId === CUSTOM_MODEL_ID && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4 p-4 bg-forest-light border border-forest-lighter rounded-lg">
            <div><label className={labelCls}>Name</label><input className={inputCls} value={custom.label} onChange={e => setCustom({ ...custom, label: e.target.value })} /></div>
            <div><label className={labelCls}>$ / 1M input</label><input type="number" min="0" step="any" className={inputCls} value={custom.input} onChange={e => setCustom({ ...custom, input: e.target.value })} /></div>
            <div><label className={labelCls}>$ / 1M output</label><input type="number" min="0" step="any" className={inputCls} value={custom.output} onChange={e => setCustom({ ...custom, output: e.target.value })} /></div>
            <div><label className={labelCls}>$ / 1M cached (optional)</label><input type="number" min="0" step="any" className={inputCls} value={custom.cachedInput} onChange={e => setCustom({ ...custom, cachedInput: e.target.value })} /></div>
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
            <span className={`px-2 py-0.5 rounded border ${results.tokensExact ? 'border-acid text-acid' : 'border-amber-400 text-amber-400'}`}>
              {results.tokenMethod}
            </span>
            {results.rows.length > 1 && <span>• {results.rows.length} calls</span>}
            {mode !== 'standard' && <span>• {PRICE_MODES[mode].label}</span>}
          </div>

          {!results.tokensExact && results.source === 'estimate' && (
            <p className="text-[10px] font-mono text-amber-400">
              This is an approximation, so the cost below is approximate too. Your response length is also a guess. For exact numbers, use the Real usage tab with the usage data from your API responses.
            </p>
          )}
          {results.assumedCount > 0 && (
            <p className="text-[10px] font-mono text-amber-400">
              {results.assumedCount} row(s) had a model name that isn't in the catalog, so {selected.label} was used for them.
            </p>
          )}
          {results.warnings?.length > 0 && (
            <p className="text-[10px] font-mono text-amber-400">{results.warnings.join(' ')}</p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Metric icon={DollarSign} label={costIsExact ? 'API cost (exact)' : 'API cost (approx.)'} value={fmtUsd(results.costUsd)} sub="from listed prices" />
            <Metric icon={ArrowDownToLine} label="Input tokens" value={fmtInt(results.tokens.input + results.tokens.cacheWrite + results.tokens.cacheWrite1h)}
              sub={results.tokens.cached > 0 ? `+ ${fmtInt(results.tokens.cached)} cache reads` : 'uncached'} />
            <Metric icon={ArrowUpFromLine} label="Output tokens" value={fmtInt(results.tokens.output)} sub={results.source === 'estimate' ? 'your expected length' : 'incl. reasoning'} />
            <Metric icon={Hash} label="Total tokens" value={fmtInt(results.rows.reduce((a, r) => a + r.run.totalTokens, 0))} sub={results.rows.length > 1 ? `across ${results.rows.length} calls` : 'this call'} />
          </div>

          <ComparisonTable
            models={catalog}
            tokens={results.tokens}
            current={results.main}
            mode={mode}
            isLoggedIn={!!user}
            onSignIn={() => openAuthModal('login')}
            onLogSwitch={handleLogSwitch}
          />
          {results.mixedModels && (
            <p className="text-[10px] font-mono text-gray-600">
              This import mixes several models. The comparison prices all tokens together against {results.main.label}, the model with the most tokens.
            </p>
          )}

          <details className="bg-forest border border-forest-light rounded-xl p-6 text-[11px] font-mono text-gray-400 leading-relaxed">
            <summary className="cursor-pointer text-gray-300 uppercase tracking-widest text-[10px]">How these numbers are calculated</summary>
            <div className="mt-4 space-y-3">
              <p><span className="text-white">Cost</span> is tokens × the listed per-million price, taken from each provider's own pricing page and last checked {PRICES_CHECKED}. Cached-input rates, Anthropic cache-write rates (1.25× for 5-minute, 2× for 1-hour) and long-context tiers are applied where the provider lists them. Prices change, so confirm on the provider's page before relying on them.</p>
              <p><span className="text-white">Tokens</span> are exact only on the Real usage tab, where they come straight from the API's usage numbers. On the Estimate tab they come from OpenAI's public o200k_base tokenizer, which matches GPT-4o models but is only an approximation for other providers (Anthropic documents that its newer models produce about 30% more tokens than older ones for the same text). Reasoning tokens are billed as output, so they are only captured when you import real usage.</p>
              <p><span className="text-white">Not included:</span> fast-mode and other premium processing rates, tool and web-search charges, and any negotiated discounts. Pricing mode only applies the flat multipliers shown.</p>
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

function Metric({ icon: Icon, label, value, sub }) {
  return (
    <div className="bg-forest border border-forest-light p-4 rounded-xl flex items-start space-x-4">
      <div className="p-2 bg-acid/10 rounded-lg"><Icon className="w-5 h-5 text-acid" /></div>
      <div>
        <div className="text-[10px] text-gray-500 font-mono tracking-widest uppercase mb-1">{label}</div>
        <div className="text-xl font-bebas tracking-wide text-white">{value}</div>
        <div className="text-[10px] text-gray-600 font-mono mt-1">{sub}</div>
      </div>
    </div>
  )
}
