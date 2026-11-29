import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { fallbackModels } from '../utils/models'
import { classifyPrompt, taskTypeLabels } from '../utils/classifier'
import { calculateEfficiencyScore, calculateCost } from '../utils/calculator'
import { recommendModel } from '../utils/recommender'
import { getEnergyEquivalent, getCo2Equivalent, getWaterEquivalent } from '../utils/equivalents'
import { useAuth } from '../context/AuthContext'
import EfficiencyBadge from './EfficiencyBadge'
import StatCard from './StatCard'
import RecommendedModel from './RecommendedModel'
import ModelComparisonChart from './ModelComparisonChart'
import ROICalculator from './ROICalculator'
import { Zap, Droplets, Cloud, DollarSign, Hash, Save, Loader2 } from 'lucide-react'

export default function PromptCalculator() {
  const { user, openAuthModal } = useAuth()
  const [prompt, setPrompt] = useState('')
  const [selectedModel, setSelectedModel] = useState('')
  const [models, setModels] = useState([])
  const [results, setResults] = useState(null)
  const [isCalculating, setIsCalculating] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)

  useEffect(() => {
    async function loadModels() {
      const { data, error } = await supabase.from('llm_coefficients').select('*')
      if (error || !data || data.length === 0) {
        setModels(fallbackModels)
        if (fallbackModels.length > 0) setSelectedModel(fallbackModels[0].model)
      } else {
        const mappedData = data.map(dbModel => {
          const fbModel = fallbackModels.find(m => m.model === dbModel.model)
          return {
            ...dbModel,
            cost_per_1k_input: dbModel.cost_per_1k_input ?? fbModel?.cost_per_1k_input ?? 0,
            cost_per_1k_output: dbModel.cost_per_1k_output ?? fbModel?.cost_per_1k_output ?? 0
          }
        })
        setModels(mappedData)
        if (mappedData.length > 0) setSelectedModel(mappedData[0].model)
      }
    }
    loadModels()
  }, [])

  const groupedModels = models.reduce((acc, model) => {
    if (!acc[model.provider]) acc[model.provider] = []
    acc[model.provider].push(model)
    return acc
  }, {})

  const handleCalculate = () => {
    if (!prompt.trim() || !selectedModel) return
    setIsCalculating(true)
    setSaveSuccess(false)

    setTimeout(() => {
      const tokenCount = Math.ceil(prompt.length / 4)
      const modelData = models.find(m => m.model === selectedModel)
      const taskType = classifyPrompt(prompt)
      
      const score = calculateEfficiencyScore(modelData, taskType)
      const costMetrics = calculateCost(tokenCount, modelData, taskType)
      const recommendation = recommendModel(taskType, modelData, models)

      setResults({
        promptText: prompt,
        modelUsed: modelData,
        tokenCount,
        taskType,
        score,
        metrics: costMetrics,
        recommendation
      })
      setIsCalculating(false)
    }, 400) // slight delay for UX
  }

  const handleSwitch = async (recommendation) => {
    if (!user) return
    
    try {
      const { error } = await supabase.from('model_switches').insert({
        user_id: user.id,
        original_model: results.modelUsed.model,
        switched_to_model: recommendation.model.model,
        token_count: results.tokenCount,
        cost_saved_usd: recommendation.costSaved * (results.tokenCount / 1000),
        energy_saved_kwh: recommendation.energySaved * (results.tokenCount / 1000),
        co2_saved_grams: recommendation.co2Saved * (results.tokenCount / 1000),
        water_saved_ml: (results.modelUsed.water_ml - recommendation.model.water_ml) * (results.tokenCount / 1000)
      })
      if (error) throw error
    } catch (err) {
      console.error('Error saving switch:', err)
    }
  }

  const handleSaveToHistory = async () => {
    if (!user || !results) return
    setIsSaving(true)
    try {
      const { error } = await supabase.from('prompt_logs').insert({
        user_id: user.id,
        prompt_text: results.promptText,
        model_used: results.modelUsed.model,
        token_count: results.metrics.totalTokens,
        efficiency_score: results.score,
        task_type: results.taskType,
        cost_usd: results.metrics.cost_usd,
        energy_kwh: results.metrics.energy_kwh,
        co2_grams: results.metrics.co2_grams,
        water_ml: results.metrics.water_ml
      })
      if (error) throw error
      setSaveSuccess(true)
    } catch (err) {
      console.error('Error saving log:', err)
      alert('Could not save to history. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="w-full max-w-4xl mx-auto space-y-8">
      <div className="bg-forest border border-forest-light rounded-2xl p-6">
        <label className="block text-[10px] uppercase tracking-widest text-gray-500 mb-2 font-mono">
          Enter your prompt
        </label>
        <textarea
          className="w-full h-32 bg-forest-light border border-forest-lighter rounded-xl p-4 text-white font-mono text-sm focus:outline-none focus:border-acid transition-colors resize-y mb-4"
          placeholder="e.g. Write a Python function that sorts a list of dictionaries by a nested key..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
        />

        <div className="flex flex-col sm:flex-row gap-4 items-center">
          <div className="w-full sm:w-1/2">
            <select
              className="w-full bg-forest-light border border-forest-lighter rounded-lg p-3 text-white font-mono text-xs focus:outline-none focus:border-acid transition-colors appearance-none"
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
            >
              {Object.keys(groupedModels).map(provider => (
                <optgroup key={provider} label={provider}>
                  {groupedModels[provider].map(m => (
                    <option key={m.model} value={m.model}>{m.model}</option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
          <div className="w-full sm:w-1/2">
            <button
              onClick={handleCalculate}
              disabled={!prompt.trim() || isCalculating}
              className="w-full sm:w-auto bg-acid hover:bg-acid-dark text-forest font-bold py-3 px-6 rounded-lg transition-colors flex items-center justify-center disabled:opacity-50 text-xs tracking-widest uppercase font-mono"
            >
              {isCalculating ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              {isCalculating ? 'Analyzing...' : 'Analyze'}
            </button>
          </div>
        </div>
      </div>

      {results && (
        <div className="space-y-6 animate-in fade-in duration-500">
          <EfficiencyBadge score={results.score} />

          <div className="flex items-center space-x-2 text-[10px] font-mono text-gray-400">
            <span>~{results.tokenCount} input tokens + ~{results.metrics.estimatedOutputTokens} estimated output tokens = ~{results.metrics.totalTokens} total</span>
            <span>•</span>
            <span className="bg-forest-light border border-forest-lighter px-2 py-0.5 rounded">{taskTypeLabels[results.taskType] || results.taskType}</span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Cost Card */}
            <div className="bg-forest border border-forest-light p-4 rounded-xl flex items-start space-x-4">
              <div className="p-2 bg-acid/10 rounded-lg">
                <DollarSign className="w-5 h-5 text-acid" />
              </div>
              <div>
                <div className="text-[10px] text-gray-500 font-mono tracking-widest uppercase mb-1">API Cost</div>
                <div className="text-xl font-bebas tracking-wide text-white">${results.metrics.cost_usd.toFixed(6)}</div>
                <div className="text-[10px] text-gray-600 font-mono mt-1">USD</div>
              </div>
            </div>

            {/* Energy Card */}
            <div className="bg-forest border border-forest-light p-4 rounded-xl flex items-start space-x-4">
              <div className="p-2 bg-acid/10 rounded-lg">
                <Zap className="w-5 h-5 text-acid" />
              </div>
              <div>
                <div className="text-[10px] text-gray-500 font-mono tracking-widest uppercase mb-1">Energy</div>
                <div className="text-xl font-bebas tracking-wide text-white">{results.metrics.energy_kwh.toExponential(1)} <span className="text-sm">kWh</span></div>
                {getEnergyEquivalent(results.metrics.energy_kwh) && <div className="text-[10px] text-gray-600 font-mono mt-1">{getEnergyEquivalent(results.metrics.energy_kwh)}</div>}
              </div>
            </div>

            {/* CO2 Card */}
            <div className="bg-forest border border-forest-light p-4 rounded-xl flex items-start space-x-4">
              <div className="p-2 bg-acid/10 rounded-lg">
                <Cloud className="w-5 h-5 text-acid" />
              </div>
              <div>
                <div className="text-[10px] text-gray-500 font-mono tracking-widest uppercase mb-1">CO₂ Emissions</div>
                <div className="text-xl font-bebas tracking-wide text-white">{results.metrics.co2_grams.toFixed(4)} <span className="text-sm">grams</span></div>
                {getCo2Equivalent(results.metrics.co2_grams) && <div className="text-[10px] text-gray-600 font-mono mt-1">{getCo2Equivalent(results.metrics.co2_grams)}</div>}
              </div>
            </div>

            {/* Water Card */}
            <div className="bg-forest border border-forest-light p-4 rounded-xl flex items-start space-x-4">
              <div className="p-2 bg-acid/10 rounded-lg">
                <Droplets className="w-5 h-5 text-acid" />
              </div>
              <div>
                <div className="text-[10px] text-gray-500 font-mono tracking-widest uppercase mb-1">Water Usage</div>
                <div className="text-xl font-bebas tracking-wide text-white">{results.metrics.water_ml.toFixed(4)} <span className="text-sm">ml</span></div>
                {getWaterEquivalent(results.metrics.water_ml) && <div className="text-[10px] text-gray-600 font-mono mt-1">{getWaterEquivalent(results.metrics.water_ml)}</div>}
              </div>
            </div>
          </div>

          <RecommendedModel 
            recommendation={results.recommendation} 
            onSwitch={handleSwitch}
            isLoggedIn={!!user}
            onSignInClick={() => openAuthModal('login')}
          />

          <div className="mt-8 pt-8 border-t border-forest-light">
            <div className="text-[10px] text-gray-500 font-mono tracking-widest uppercase mb-4">
              CO₂ COMPARISON ACROSS MODELS
            </div>
            <ModelComparisonChart 
              data={models} 
              recommendedModelId={results.recommendation?.model?.model} 
            />
          </div>

          <div className="mt-8">
            <ROICalculator 
              currentModel={results.modelUsed}
              recommendedModel={results.recommendation?.model}
              tokenCount={results.tokenCount}
              taskType={results.taskType}
            />
          </div>

          <div className="flex justify-end pt-4">
            {user ? (
              <button
                onClick={handleSaveToHistory}
                disabled={isSaving || saveSuccess}
                className={`flex items-center px-4 py-2 rounded text-xs font-mono tracking-widest uppercase border transition-colors ${
                  saveSuccess 
                    ? 'border-acid text-acid bg-acid/10' 
                    : 'border-forest-light text-gray-400 hover:border-acid hover:text-acid'
                }`}
              >
                {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                {saveSuccess ? 'Saved' : 'Save to History'}
              </button>
            ) : (
              <button
                onClick={() => openAuthModal('login')}
                className="flex items-center px-4 py-2 rounded text-xs font-mono tracking-widest uppercase border border-forest-light text-gray-400 hover:border-acid hover:text-acid transition-colors"
              >
                Sign in to save
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}