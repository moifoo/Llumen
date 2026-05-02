export default function EfficiencyBadge({ score }) {
  let colorClass = 'border-green-500 shadow-[0_0_15px_rgba(34,197,94,0.3)]'
  if (score <= 40) {
    colorClass = 'border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.3)]'
  } else if (score <= 70) {
    colorClass = 'border-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.3)]'
  }

  return (
    <div className="flex flex-col items-center justify-center p-8 bg-forest border border-forest-light rounded-2xl w-full">
      <div className={`w-32 h-32 rounded-full border-4 flex items-center justify-center ${colorClass} mb-4`}>
        <span className="text-5xl font-bebas text-white tracking-wide">
          {score}
        </span>
      </div>
      <h3 className="text-sm text-gray-500 font-mono tracking-widest uppercase">Efficiency Score</h3>
    </div>
  )
}
