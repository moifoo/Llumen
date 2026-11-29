export default function About() {
  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 bg-forest">
      <div className="max-w-4xl mx-auto space-y-12">
        <div className="text-center">
          <h1 className="text-5xl font-bebas text-white mb-4 tracking-wide uppercase">About LLumen</h1>
          <p className="text-xs text-gray-400 font-mono tracking-wide">Bringing transparency to the hidden cost of AI.</p>
        </div>

        <section className="bg-forest-light border border-forest-lighter p-8 rounded-xl">
          <h2 className="text-3xl font-bebas text-white mb-6 tracking-wide">Pillar 1: Efficiency</h2>
          <p className="text-gray-300 mb-4 leading-relaxed">
            LLumen's Efficiency Score (0-100) shows how much less energy a model uses than the most energy-intensive size class, for the same tokens. Most people reach for the biggest model by default, even when a smaller one handles the job. Using the wrong model for the task is like using a sledgehammer to crack a nut.</p>
          <p className="text-gray-300 mb-4 leading-relaxed">
            Energy figures are estimates, not measurements. They are anchored to published per-query numbers from Google, Epoch AI and Microsoft Research, and each model is assigned a size class (small, mid or large). The calculator shows an uncertainty range and explains its method, and the Real usage tab uses exact token counts from your own API responses.</p>
        </section>

        <section className="bg-forest-light border border-forest-lighter p-8 rounded-xl">
          <h2 className="text-3xl font-bebas text-white mb-6 tracking-wide">Pillar 2: Cost</h2>
          <p className="text-gray-300 mb-4 leading-relaxed">
            AI API costs add up fast. For example, GPT-4 costs up to 60x more per token than phi-3-mini. Developers and teams routinely overspend on model selection by defaulting to the most capable model for every task.
          </p>
          <p className="text-gray-300 mb-4 leading-relaxed">
            API cost is exact arithmetic on listed per-million-token prices, including cached-input and long-context rates where they apply. Paste your real API usage and LLumen prices every call, then shows what the same tokens would cost on every other model. Prices change often, so each model lists the date it was last checked.</p>
        </section>

        <section className="bg-forest-light border border-forest-lighter p-8 rounded-xl">
          <h2 className="text-3xl font-bebas text-white mb-6 tracking-wide">Pillar 3: Environment</h2>
          <p className="text-gray-300 mb-4 leading-relaxed">
            Every AI query consumes electricity, emits CO₂, and uses water for data center cooling. These costs are invisible at the point of use — LLumen makes them visible. 
          </p>
          <ul className="list-disc pl-5 text-gray-300 space-y-2 mb-6">
            <li><strong>Data Sources:</strong> University of Massachusetts Amherst (2019), Carnegie Mellon (2023), Goldman Sachs (2024).</li>
            <li><strong>Estimates:</strong> Figures are estimates based on published research. Actual values vary by data center location, hardware, and load.</li>
            <li><strong>Honest Tracking:</strong> LLumen only claims savings the user has explicitly confirmed via the "I switched" button — never auto-assumed.</li>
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
