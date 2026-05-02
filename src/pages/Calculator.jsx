import PromptCalculator from '../components/PromptCalculator'

export default function Calculator() {
  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-12">
          <h1 className="text-5xl font-bebas text-acid mb-4 tracking-wide uppercase">Calculate Your Impact</h1>
          <p className="text-xs text-gray-400 font-mono tracking-wide">
            Paste a prompt, pick a model, see the real environmental cost.
          </p>
        </div>
        
        <PromptCalculator />
      </div>
    </div>
  )
}
