import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, ReferenceLine } from 'recharts'

export default function ModelComparisonChart({ data, recommendedModelId }) {
  if (!data || data.length === 0) return null

  // Sort data by CO2 for better visualization
  const sortedData = [...data].sort((a, b) => b.co2_grams - a.co2_grams)

  const providerColors = {
    OpenAI: '#10a37f',
    Anthropic: '#d97757',
    Google: '#4285f4',
    Meta: '#0668E1',
    Mistral: '#f26522',
    Cohere: '#39594d',
    Databricks: '#ff3621',
    xAI: '#000000',
    Microsoft: '#00a4ef',
  }

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const { model, provider, co2_grams, cost_per_1k_input, cost_per_1k_output } = payload[0].payload
      return (
        <div className="bg-[#0d1f1a] border border-[#2a5245] p-3 rounded shadow-lg text-sm font-sans">
          <p className="font-bold text-white">{model}</p>
          <p className="text-gray-400 text-xs mb-2">{provider}</p>
          <p className="text-[#7fff00] font-mono">CO₂: {co2_grams.toFixed(4)}g</p>
          <p className="text-[#7fff00] font-mono">Cost: ${cost_per_1k_input?.toFixed(6) || '0.000000'} in / ${cost_per_1k_output?.toFixed(6) || '0.000000'} out</p>
        </div>
      )
    }
    return null
  }

  return (
    <div className="w-full">
      <div className="w-full">
        <ResponsiveContainer width="100%" height={400}>
          <BarChart
            layout="vertical"
            data={sortedData}
            margin={{ top: 5, right: 30, left: 100, bottom: 5 }}
          >
            <XAxis type="number" stroke="#2a5245" tick={{fill: '#4b5563', fontFamily: 'JetBrains Mono', fontSize: 10}} />
            <YAxis 
              type="category" 
              dataKey="model" 
              stroke="#2a5245" 
              tick={{fill: '#9ca3af', fontFamily: 'JetBrains Mono', fontSize: 10}}
              width={120}
            />
            <Tooltip content={<CustomTooltip />} cursor={{fill: '#163229', opacity: 0.4}} />
            <Bar dataKey="co2_grams" radius={[0, 4, 4, 0]}>
              {sortedData.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={entry.model === recommendedModelId ? '#7fff00' : (providerColors[entry.provider] || '#8884d8')} 
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-4 flex flex-wrap gap-3 justify-center text-xs font-sans">
        {Object.entries(providerColors).map(([provider, color]) => (
          <div key={provider} className="flex items-center">
            <span className="w-3 h-3 rounded-full mr-1" style={{ backgroundColor: color }}></span>
            <span className="text-gray-400">{provider}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
