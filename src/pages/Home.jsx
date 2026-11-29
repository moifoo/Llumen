import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { MODELS } from '../utils/models'

export default function Home() {
  const models = MODELS
  const outputs = models.map(m => m.output)
  const priceSpread = Math.round(Math.max(...outputs) / Math.min(...outputs))
  const cacheDiscount = Math.round(
    Math.max(...models.filter(m => m.cachedInput != null).map(m => (1 - m.cachedInput / m.input) * 100))
  )
  const [tickerIndex, setTickerIndex] = useState(0)

  const tickerTexts = [
    `💰 Listed output prices differ ${priceSpread}x across these models`,
    `⚡ Cached input costs up to ${cacheDiscount}% less than regular input`,
    '🔢 Paste your API usage to price every call exactly'
  ]

  useEffect(() => {
    const tickerInterval = setInterval(() => {
      setTickerIndex(prev => (prev + 1) % tickerTexts.length)
    }, 4000)
    return () => clearInterval(tickerInterval)
  }, [])

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 sm:py-32 bg-forest flex flex-col items-center justify-center text-center px-4">
        <h1 className="text-7xl sm:text-8xl md:text-9xl text-white mb-6 font-bebas leading-[0.9]">
          YOUR AI,<br/><span className="text-acid">AUDITED.</span>
        </h1>
        
        <p className="max-w-2xl text-xs sm:text-sm text-gray-400 font-mono mb-8 leading-relaxed">
          LLumen shows you the real cost of every AI prompt — exact tokens,<br className="hidden sm:block" />
          exact prices, every model side by side. Pick smarter. Spend less.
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

      {/* Facts computed from the catalog */}
      <section className="py-12 bg-forest border-y border-forest-light">
        <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 sm:grid-cols-3 gap-8 text-center items-start">
          <div>
            <div className="text-4xl sm:text-5xl font-bebas text-acid mb-2">{models.length}</div>
            <div className="text-[10px] text-gray-500 font-mono tracking-widest uppercase">Models with prices copied from provider pages</div>
          </div>
          <div>
            <div className="text-4xl sm:text-5xl font-bebas text-acid mb-2">{priceSpread}x</div>
            <div className="text-[10px] text-gray-500 font-mono tracking-widest uppercase">Output price spread across them</div>
          </div>
          <div>
            <div className="text-4xl sm:text-5xl font-bebas text-acid mb-2">{cacheDiscount}%</div>
            <div className="text-[10px] text-gray-500 font-mono tracking-widest uppercase">Largest cached-input discount</div>
          </div>
        </div>
        <p className="text-center mt-8 text-[9px] font-mono text-gray-600 uppercase tracking-widest px-4">
          * Calculated from the listed standard prices. Prices change, so each model shows the date it was last checked.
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
                Paste a prompt to count its tokens, or paste the usage data from your API responses for exact numbers.
              </p>
            </div>
            <div className="bg-white p-8 relative overflow-hidden shadow-sm">
              <div className="absolute -right-4 -top-8 text-9xl font-bebas text-acid opacity-20 pointer-events-none">02</div>
              <h3 className="text-xl font-bebas tracking-wide mb-4 relative z-10">PICK YOUR MODEL</h3>
              <p className="text-xs font-mono text-gray-600 leading-relaxed relative z-10">
                Choose a current OpenAI or Anthropic model, or enter your own prices for any other model.
              </p>
            </div>
            <div className="bg-white p-8 relative overflow-hidden shadow-sm">
              <div className="absolute -right-4 -top-8 text-9xl font-bebas text-acid opacity-20 pointer-events-none">03</div>
              <h3 className="text-xl font-bebas tracking-wide mb-4 relative z-10">SEE THE FULL PICTURE</h3>
              <p className="text-xs font-mono text-gray-600 leading-relaxed relative z-10">
                Get the API cost in USD, including cached-token and long-context pricing, plus what the same tokens would cost on every other model.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Model Showcase Marquee */}
      <section className="py-24 bg-forest overflow-hidden text-center">
        <h2 className="text-5xl font-bebas text-white mb-6">{models.length} MODELS. ONE COMPARISON.</h2>
        <p className="text-xs font-mono text-gray-400 mb-16 uppercase tracking-widest">
          From the most capable to the cheapest - see what your choice really costs.
        </p>
        <div className="flex space-x-6 animate-[marquee_40s_linear_infinite] whitespace-nowrap pl-6">
          {models.concat(models).map((model, i) => (
            <div key={`${model.id}-${i}`} className="inline-block bg-forest-light border border-forest-lighter p-4 rounded min-w-[200px] text-left">
              <div className="text-[9px] text-[#4285f4] mb-1 font-mono uppercase tracking-widest">{model.provider}</div>
              <div className="font-bebas tracking-wide text-white text-xl mb-4">{model.label}</div>
              <div className="space-y-1">
                <div className="text-[10px] font-mono text-gray-300">
                  💰 ${model.input} in / ${model.output} out <br/> per 1M tokens
                </div>
                {model.cachedInput != null && (
                  <div className="text-[10px] font-mono text-gray-300">
                    ⚡ ${model.cachedInput} per 1M cached tokens
                  </div>
                )}
              </div>
              <div className="mt-4 pt-3 border-t border-forest-lighter text-[9px] text-gray-500 font-mono tracking-widest uppercase">
                Checked {model.checked}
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

      {/* Final CTA */}
      <section className="py-32 bg-acid text-center">
        <h2 className="text-6xl font-bebas text-forest mb-4">START COUNTING.</h2>
        <p className="text-xs font-mono text-forest mb-10 tracking-widest uppercase">Free to use. No credit card. See exact costs instantly.</p>
        <Link
          to="/calculator"
          className="inline-flex items-center justify-center px-8 py-3 text-xs font-mono tracking-widest uppercase font-bold text-white bg-forest hover:bg-[#081512] transition-colors"
        >
          Calculate My Costs &rarr;
        </Link>
      </section>
    </div>
  )
}
