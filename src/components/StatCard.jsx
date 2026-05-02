export default function StatCard({ title, value, unit, icon: Icon, description, highlight }) {
  return (
    <div className={`bg-[#163229] border ${highlight ? 'border-[#7fff00]' : 'border-[#2a5245]'} rounded-xl p-5 flex flex-col h-full`}>
      <div className="flex items-center text-gray-400 mb-3 font-sans">
        {Icon && <Icon className={`w-5 h-5 mr-2 ${highlight ? 'text-[#7fff00]' : ''}`} />}
        <span className="text-sm font-medium">{title}</span>
      </div>
      <div className="mt-auto">
        <div className="flex items-baseline">
          <span className="text-2xl sm:text-3xl font-bold text-white font-mono tracking-tight break-all">
            {value}
          </span>
          {unit && (
            <span className="ml-1 text-sm text-gray-400 font-sans">{unit}</span>
          )}
        </div>
        {description && (
          <p className="mt-2 text-xs text-[#7fff00]/80 font-sans">{description}</p>
        )}
      </div>
    </div>
  )
}
