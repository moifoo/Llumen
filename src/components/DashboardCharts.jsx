import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts'

const dayKey = d => new Date(d).toISOString().split('T')[0]
const dayLabel = d => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

export function DashboardCharts({ logs, switches }) {
  if (!logs || logs.length === 0) return null

  const last30Days = [...Array(30)].map((_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (29 - i))
    return dayKey(d)
  })

  const daily = {}
  last30Days.forEach(date => {
    daily[date] = { date, cost: 0, saved: 0, input: 0, output: 0 }
  })
  logs.forEach(log => {
    const k = dayKey(log.created_at)
    if (daily[k]) {
      daily[k].cost += log.cost_usd || 0
      daily[k].input += log.input_tokens || 0
      daily[k].output += log.output_tokens || 0
    }
  })
  switches.forEach(sw => {
    const k = dayKey(sw.created_at)
    if (daily[k]) daily[k].saved += sw.cost_saved_usd || 0
  })
  const dailyData = Object.values(daily).map(d => ({ ...d, dateStr: dayLabel(d.date) }))

  // Per-model totals
  const byModel = {}
  logs.forEach(log => {
    const m = byModel[log.model_used] || (byModel[log.model_used] = { name: log.model_used, count: 0, cost: 0 })
    m.count += 1
    m.cost += log.cost_usd || 0
  })
  const topByCount = Object.values(byModel).sort((a, b) => b.count - a.count).slice(0, 5)
  const topBySpend = Object.values(byModel).sort((a, b) => b.cost - a.cost).slice(0, 5)

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-forest border border-forest-lighter p-3 rounded shadow-lg text-sm font-mono">
          <p className="font-bold text-white mb-2">{label}</p>
          {payload.map((p, i) => (
            <p key={i} style={{ color: p.color }} className="font-mono">
              {p.name}: {typeof p.value === 'number' && p.value % 1 !== 0 ? p.value.toFixed(6) : p.value}
            </p>
          ))}
        </div>
      )
    }
    return null
  }

  const axis = { stroke: '#4b5563', tick: { fill: '#9ca3af', fontSize: 10 } }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">

      <div className="bg-forest-light border border-forest-lighter rounded-xl p-6 h-[350px]">
        <h3 className="text-2xl font-bebas text-white mb-4 tracking-wide uppercase">Daily Cost (Last 30 Days)</h3>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={dailyData} margin={{ top: 5, right: 5, left: 10, bottom: 25 }}>
            <XAxis dataKey="dateStr" {...axis} />
            <YAxis {...axis} tickFormatter={v => `$${v}`} />
            <Tooltip content={<CustomTooltip />} />
            <Legend verticalAlign="top" height={36} />
            <Line type="monotone" dataKey="cost" name="Cost (USD)" stroke="#7fff00" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="saved" name="Saved by switching (USD)" stroke="#ffffff" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-forest-light border border-forest-lighter rounded-xl p-6 h-[350px]">
        <h3 className="text-2xl font-bebas text-white mb-4 tracking-wide uppercase">Daily Tokens (Last 30 Days)</h3>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={dailyData} margin={{ top: 5, right: 5, left: 10, bottom: 25 }}>
            <XAxis dataKey="dateStr" {...axis} />
            <YAxis {...axis} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: '#2a5245', opacity: 0.4 }} />
            <Legend verticalAlign="top" height={36} />
            <Bar dataKey="input" name="Input tokens" stackId="t" fill="#4285f4" />
            <Bar dataKey="output" name="Output tokens" stackId="t" fill="#7fff00" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-forest-light border border-forest-lighter rounded-xl p-6 h-[350px]">
        <h3 className="text-2xl font-bebas text-white mb-4 tracking-wide uppercase">Top Models by Spend</h3>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={topBySpend} layout="vertical" margin={{ top: 5, right: 30, left: 60, bottom: 25 }}>
            <XAxis type="number" {...axis} tickFormatter={v => `$${v}`} />
            <YAxis dataKey="name" type="category" {...axis} width={110} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: '#2a5245', opacity: 0.4 }} />
            <Bar dataKey="cost" name="Cost (USD)" fill="#7fff00" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-forest-light border border-forest-lighter rounded-xl p-6 h-[350px]">
        <h3 className="text-2xl font-bebas text-white mb-4 tracking-wide uppercase">Top Models by Calls</h3>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={topByCount} layout="vertical" margin={{ top: 5, right: 30, left: 60, bottom: 25 }}>
            <XAxis type="number" {...axis} allowDecimals={false} />
            <YAxis dataKey="name" type="category" {...axis} width={110} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: '#2a5245', opacity: 0.4 }} />
            <Bar dataKey="count" name="Calls" fill="#4285f4" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

    </div>
  )
}
