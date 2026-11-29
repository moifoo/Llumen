export default function About() {
  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 bg-forest">
      <div className="max-w-4xl mx-auto space-y-12">
        <div className="text-center">
          <h1 className="text-5xl font-bebas text-white mb-4 tracking-wide uppercase">About LLumen</h1>
          <p className="text-xs text-gray-400 font-mono tracking-wide">Bringing transparency to what AI really costs.</p>
        </div>

        <section className="bg-forest-light border border-forest-lighter p-8 rounded-xl">
          <h2 className="text-3xl font-bebas text-white mb-6 tracking-wide">Pillar 1: Exact cost</h2>
          <p className="text-gray-300 mb-4 leading-relaxed">
            Model prices differ enormously, and it is easy to default to the most expensive model for every task. LLumen prices your tokens using the per-million-token prices from each provider's own pricing page, including cached-input rates, Anthropic cache-write rates and long-context tiers.
          </p>
          <p className="text-gray-300 mb-4 leading-relaxed">
            Prices change often, so every model shows the date it was last checked. Anything not in the catalog can be priced with the custom model option.
          </p>
        </section>

        <section className="bg-forest-light border border-forest-lighter p-8 rounded-xl">
          <h2 className="text-3xl font-bebas text-white mb-6 tracking-wide">Pillar 2: Exact tokens</h2>
          <p className="text-gray-300 mb-4 leading-relaxed">
            The Real usage tab takes the token counts your API actually returned, so cost is exact rather than guessed. The Estimate tab counts tokens with OpenAI's public tokenizer. That matches GPT-4o models but is only an approximation for other providers, and the app says so whenever it applies.
          </p>
          <p className="text-gray-300 mb-4 leading-relaxed">
            Paste a prompt or an API response, see the cost, then see what the same tokens would cost on every other model.
          </p>
        </section>

        <section className="bg-forest-light border border-forest-lighter p-8 rounded-xl">
          <h2 className="text-3xl font-bebas text-white mb-6 tracking-wide">What LLumen does not claim</h2>
          <p className="text-gray-300 mb-4 leading-relaxed">
            LLumen does not report energy, carbon or water figures for individual prompts. Providers have not published per-model measurements for current models, and published estimates for similar queries differ by an order of magnitude depending on what is counted, so any specific per-prompt number would look more precise than it is.
          </p>
          <ul className="list-disc pl-5 text-gray-300 space-y-2 mb-6">
            <li><strong>Savings are only what you log:</strong> a switch is recorded only when you click Log switch, and the saving is the exact price difference for those tokens.</li>
            <li><strong>Cheaper is not equal quality:</strong> the comparison holds token counts fixed, but different models can use different token counts and may need more or fewer output tokens.</li>
          </ul>
        </section>

        <section className="bg-forest-light border border-forest-lighter p-8 rounded-xl text-center">
          <h2 className="text-2xl font-bebas text-white mb-4 tracking-wide">Built With</h2>
          <p className="text-gray-400 mb-6 font-mono text-xs">
            Supabase • Recharts • React • Tailwind
          </p>
          <a href="https://github.com/moifoo/llumen" target="_blank" rel="noopener noreferrer" className="text-acid hover:underline font-bold inline-flex items-center text-xs font-mono uppercase tracking-widest border border-forest-lighter bg-forest px-4 py-2 rounded transition-colors hover:border-acid">
            View Source on GitHub &rarr;
          </a>
        </section>
      </div>
    </div>
  )
}
