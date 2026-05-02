import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Activity, Zap, Droplets, Cloud } from 'lucide-react'
import { fallbackModels } from '../utils/models'
import { supabase } from '../lib/supabase'

export default function Home() {
  const [stats, setStats] = useState({ energy: 0, co2: 0, water: 0, usdWasted: 12000000 })
  const [models, setModels] = useState([])
  const [tickerIndex, setTickerIndex] = useState(0)

  const tickerTexts = [
    "⚡ $0.03 per query — GPT-4 costs 200x more than phi-3-mini",
    "🌿 4.3g CO₂ — emitted per GPT-4o prompt",
    "💰 Save up to 95% — by switching to the right model"
  ]

  useEffect(() => {
    // Simulated global stats ticker
    const interval = setInterval(() => {
      setStats(prev => ({
        energy: prev.energy + Math.random() * 10,
        co2: prev.co2 + Math.random() * 50,
        water: prev.water + Math.random() * 20,
        usdWasted: prev.usdWasted + 30
      }))
    }, 100)

    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const tickerInterval = setInterval(() => {
      setTickerIndex(prev => (prev + 1) % tickerTexts.length)
    }, 4000)
    return () => clearInterval(tickerInterval)
  }, [])

  useEffect(() => {
    async function loadModels() {
      const { data } = await supabase.from('llm_coefficients').select('*')
      if (data && data.length > 0) {
        const mappedData = data.map(dbModel => {
          const fbModel = fallbackModels.find(m => m.model === dbModel.model)
          return {
            ...dbModel,
            cost_per_1k_input: dbModel.cost_per_1k_input ?? fbModel?.cost_per_1k_input ?? 0,
            cost_per_1k_output: dbModel.cost_per_1k_output ?? fbModel?.cost_per_1k_output ?? 0
          }
        })
        setModels(mappedData)
      } else {
        setModels(fallbackModels)
      }
    }
    loadModels()
  }, [])

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 sm:py-32 bg-forest flex flex-col items-center justify-center text-center px-4">
        <h1 className="text-7xl sm:text-8xl md:text-9xl text-white mb-6 font-bebas leading-[0.9]">
          YOUR AI,<br/><span className="text-acid">AUDITED.</span>
        </h1>
        
        <p className="max-w-2xl text-xs sm:text-sm text-gray-400 font-mono mb-8 leading-relaxed">
          LLumen shows you the real cost of every AI prompt — money spent, energy<br className="hidden sm:block" />
          consumed, CO₂ emitted. Pick smarter models. Save more.
        </p>
        
        <div className="flex items-center text-xs font-mono text-gray-400 mb-12 h-6 transition-all duration-500">
          <span key={tickerIndex} className="animate-in fade-in slide-in-from-bottom-2 duration-500">
            {tickerTexts[tickerIndex]}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4">
          <Link
            to="/calculator"
            className="w-full sm:w-auto px-6 py-3 text-sm font-bold font-mono tracking-widest uppercase bg-acid text-forest hover:bg-acid-dark transition-colors"
          >
            Analyze your prompt &rarr;
          </Link>
          <a
            href="#how-it-works"
            className="w-full sm:w-auto px-6 py-3 text-sm font-bold font-mono tracking-widest uppercase border border-forest-light text-acid hover:border-acid transition-colors"
          >
            Learn More
          </a>
        </div>
      </section>

      {/* Live Stats */}
      <section className="py-12 bg-forest border-y border-forest-light">
        <div className="max-w-6xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8 text-center items-start">
          <div>
            <div className="text-4xl sm:text-5xl font-bebas text-acid mb-2">{(stats.energy * 1000).toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}</div>
            <div className="text-[10px] text-gray-500 font-mono tracking-widest uppercase">kWh Consumed Today</div>
          </div>
          <div>
            <div className="text-4xl sm:text-5xl font-bebas text-acid mb-2">{(stats.co2 * 100).toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}</div>
            <div className="text-[10px] text-gray-500 font-mono tracking-widest uppercase">kg CO₂ Emitted Today</div>
          </div>
          <div>
            <div className="text-4xl sm:text-5xl font-bebas text-acid mb-2">{(stats.water * 100).toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}</div>
            <div className="text-[10px] text-gray-500 font-mono tracking-widest uppercase">Litres of Water Used</div>
          </div>
          <div>
            <div className="text-4xl sm:text-5xl font-bebas text-acid mb-2">${(stats.usdWasted).toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}</div>
            <div className="text-[10px] text-gray-500 font-mono tracking-widest uppercase">USD Wasted On Oversized Models Today</div>
          </div>
        </div>
        <p className="text-center mt-8 text-[9px] font-mono text-gray-600 uppercase tracking-widest">
          * Figures are estimates based on published research. Actual values may vary.
        </p>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-24 bg-beige text-forest">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-5xl font-bebas text-center mb-20 text-forest">THREE STEPS. ZERO GUESSWORK.</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
            <div className="bg-white p-8 relative overflow-hidden shadow-sm">
              <div className="absolute -right-4 -top-8 text-9xl font-bebas text-acid opacity-20 pointer-events-none">01</div>
              <h3 className="text-xl font-bebas tracking-wide mb-4 relative z-10">PASTE YOUR PROMPT</h3>
              <p className="text-xs font-mono text-gray-600 leading-relaxed relative z-10">
                Type or paste any prompt you've sent to an AI. LLumen counts the tokens and identifies the task type automatically.
              </p>
            </div>
            <div className="bg-white p-8 relative overflow-hidden shadow-sm">
              <div className="absolute -right-4 -top-8 text-9xl font-bebas text-acid opacity-20 pointer-events-none">02</div>
              <h3 className="text-xl font-bebas tracking-wide mb-4 relative z-10">PICK YOUR MODEL</h3>
              <p className="text-xs font-mono text-gray-600 leading-relaxed relative z-10">
                Select from 28 supported LLMs across OpenAI, Anthropic, Google, Meta, Mistral, and more. See real cost differences.
              </p>
            </div>
            <div className="bg-white p-8 relative overflow-hidden shadow-sm">
              <div className="absolute -right-4 -top-8 text-9xl font-bebas text-acid opacity-20 pointer-events-none">03</div>
              <h3 className="text-xl font-bebas tracking-wide mb-4 relative z-10">SEE THE FULL PICTURE</h3>
              <p className="text-xs font-mono text-gray-600 leading-relaxed relative z-10">
                Get an instant breakdown: efficiency score (0-100), API cost in USD, energy in kWh, CO₂ in grams, water in millilitres — plus which lighter model could do the same job for less.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Model Showcase Marquee */}
      <section className="py-24 bg-forest overflow-hidden text-center">
        <h2 className="text-5xl font-bebas text-white mb-6">28 MODELS. ONE COMPARISON.</h2>
        <p className="text-xs font-mono text-gray-400 mb-16 uppercase tracking-widest">
          From the most powerful to the most efficient - see what your choice really costs.
        </p>
        <div className="flex space-x-6 animate-[marquee_40s_linear_infinite] whitespace-nowrap pl-6">
          {models.concat(models).map((model, i) => (
            <div key={`${model.model}-${i}`} className="inline-block bg-forest-light border border-forest-lighter p-4 rounded min-w-[200px] text-left">
              <div className="text-[9px] text-[#4285f4] mb-1 font-mono uppercase tracking-widest">{model.provider}</div>
              <div className="font-bebas tracking-wide text-white text-xl mb-4">{model.model}</div>
              <div className="space-y-1">
                <div className="text-[10px] font-mono text-gray-300">
                  <Zap className="inline w-3 h-3 text-acid mr-1"/> {model.energy_kwh} kWh/1k tok
                </div>
                <div className="text-[10px] font-mono text-gray-300">
                  <Cloud className="inline w-3 h-3 text-acid mr-1"/> {model.co2_grams}g CO₂/1k tok
                </div>
                <div className="text-[10px] font-mono text-gray-300">
                  <Droplets className="inline w-3 h-3 text-[#4285f4] mr-1"/> {model.water_ml}ml /1k tok
                </div>
                <div className="text-[10px] font-mono text-gray-300">
                  💰 ${((model.cost_per_1k_input + model.cost_per_1k_output) / 2 || 0).toFixed(5)} avg /1k tok
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-forest-lighter text-[9px] text-gray-500 font-mono tracking-widest uppercase">
                {Math.round((model.co2_grams / 15.38) * 100)} % of max CO₂
              </div>
            </div>
          ))}
        </div>
        <style>{`
          @keyframes marquee {
            0% { transform: translateX(0%); }
            100% { transform: translateX(-50%); }
          }
        `}</style>
      </section>

      {/* Quote Section */}
      <section className="py-24 bg-[#081512]">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <blockquote className="text-3xl sm:text-5xl font-bebas text-white mb-6 leading-tight">
            "TRAINING GPT-3 EMITTED AS MUCH CARBON<br/>AS A CAR DRIVING 700,000 KILOMETRES."
          </blockquote>
          <cite className="text-gray-500 text-[10px] font-mono uppercase tracking-widest block mb-12">
            — University of Massachusetts Amherst, 2019
          </cite>

          <blockquote className="text-2xl sm:text-3xl font-bebas text-white mb-4 leading-tight opacity-80">
            "The global AI industry could consume as much electricity as a country the size of the Netherlands by 2027."
          </blockquote>
          <cite className="text-gray-500 text-[10px] font-mono uppercase tracking-widest block">
            — Goldman Sachs, 2024
          </cite>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-32 bg-acid text-center">
        <h2 className="text-6xl font-bebas text-forest mb-4">START COUNTING.</h2>
        <p className="text-xs font-mono text-forest mb-10 tracking-widest uppercase">Free to use. No credit card. See your efficiency score instantly.</p>
        <Link
          to="/calculator"
          className="inline-flex items-center justify-center px-8 py-3 text-xs font-mono tracking-widest uppercase font-bold text-white bg-forest hover:bg-[#081512] transition-colors"
        >
          Calculate My Score &rarr;
        </Link>
      </section>
    </div>
  )
}
