import { LineChart, Line, BarChart, Bar, PieChart, Pie, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, Legend } from 'recharts'
import { taskTypeLabels } from '../utils/classifier'

export function DashboardCharts({ logs, switches }) {
  if (!logs || logs.length === 0) return null

  // Process data for charts
  
  // 1. Daily CO2 (Last 30 days)
  const last30Days = [...Array(30)].map((_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (29 - i))
    return d.toISOString().split('T')[0]
  })

  const dailyDataMap = {}
  last30Days.forEach(date => {
    dailyDataMap[date] = { date, consumed: 0, saved: 0 }
  })

  logs.forEach(log => {
    const date = new Date(log.created_at).toISOString().split('T')[0]
    if (dailyDataMap[date]) {
      dailyDataMap[date].consumed += log.co2_grams
    }
  })

  switches.forEach(sw => {
    const date = new Date(sw.created_at).toISOString().split('T')[0]
    if (dailyDataMap[date]) {
      dailyDataMap[date].saved += sw.co2_saved_grams
    }
  })

  const dailyData = Object.values(dailyDataMap).map(d => ({
    ...d,
    dateStr: new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }))

  // 2. Most Used Models
  const modelUsageMap = {}
  logs.forEach(log => {
    modelUsageMap[log.model_used] = (modelUsageMap[log.model_used] || 0) + 1
  })
  const modelData = Object.entries(modelUsageMap)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)

  // 3. Task Type Distribution
  const taskMap = {}
  logs.forEach(log => {
    taskMap[log.task_type] = (taskMap[log.task_type] || 0) + 1
  })
  const taskData = Object.entries(taskMap).map(([name, value]) => ({ 
    name: taskTypeLabels[name] || name, 
    value 
  }))
  const COLORS = ['#7fff00', '#10a37f', '#4285f4', '#f26522', '#d97757', '#00a4ef']

  // 4. Efficiency Score Trend
  const scoreTrendData = last30Days.map(date => {
    const dayLogs = logs.filter(l => new Date(l.created_at).toISOString().split('T')[0] === date)
    if (dayLogs.length === 0) return { dateStr: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), score: null }
    const avgScore = dayLogs.reduce((acc, l) => acc + l.efficiency_score, 0) / dayLogs.length
    return { dateStr: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), score: avgScore }
  }).filter(d => d.score !== null)

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-forest border border-forest-lighter p-3 rounded shadow-lg text-sm font-mono">
          <p className="font-bold text-white mb-2">{label}</p>
          {payload.map((p, i) => (
            <p key={i} style={{ color: p.color }} className="font-mono">
              {p.name}: {typeof p.value === 'number' && p.value % 1 !== 0 ? p.value.toFixed(2) : p.value}
            </p>
          ))}
        </div>
      )
    }
    return null
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
      
      {/* CO2 Chart */}
      <div className="bg-forest-light border border-forest-lighter rounded-xl p-6 h-[350px]">
        <h3 className="text-2xl font-bebas text-white mb-4 tracking-wide uppercase">Daily CO₂ (Last 30 Days)</h3>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={dailyData} margin={{ top: 5, right: 5, left: -20, bottom: 25 }}>
            <XAxis dataKey="dateStr" stroke="#4b5563" tick={{fill: '#9ca3af', fontSize: 10}} />
            <YAxis stroke="#4b5563" tick={{fill: '#9ca3af', fontSize: 10}} />
            <Tooltip content={<CustomTooltip />} />
            <Legend verticalAlign="top" height={36}/>
            <Line type="monotone" dataKey="consumed" name="CO₂ Consumed (g)" stroke="#7fff00" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="saved" name="CO₂ Saved (g)" stroke="#ffffff" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Model Usage */}
      <div className="bg-forest-light border border-forest-lighter rounded-xl p-6 h-[350px]">
        <h3 className="text-2xl font-bebas text-white mb-4 tracking-wide uppercase">Top Models Used</h3>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={modelData} layout="vertical" margin={{ top: 5, right: 30, left: 60, bottom: 25 }}>
            <XAxis type="number" stroke="#4b5563" tick={{fill: '#9ca3af', fontSize: 10}} />
            <YAxis dataKey="name" type="category" stroke="#4b5563" tick={{fill: '#9ca3af', fontSize: 10}} width={80} />
            <Tooltip content={<CustomTooltip />} cursor={{fill: '#2a5245', opacity: 0.4}} />
            <Bar dataKey="count" name="Prompts" fill="#7fff00" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Task Distribution */}
      <div className="bg-forest-light border border-forest-lighter rounded-xl p-6 h-[350px]">
        <h3 className="text-2xl font-bebas text-white mb-4 tracking-wide uppercase">Task Types</h3>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={taskData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={5}
              dataKey="value"
            >
              {taskData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend layout="vertical" verticalAlign="middle" align="right" />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Efficiency Score Trend */}
      <div className="bg-forest-light border border-forest-lighter rounded-xl p-6 h-[350px]">
        <h3 className="text-2xl font-bebas text-white mb-4 tracking-wide uppercase">Average Efficiency Score</h3>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={scoreTrendData} margin={{ top: 5, right: 5, left: -20, bottom: 25 }}>
            <XAxis dataKey="dateStr" stroke="#4b5563" tick={{fill: '#9ca3af', fontSize: 10}} />
            <YAxis domain={[0, 100]} stroke="#4b5563" tick={{fill: '#9ca3af', fontSize: 10}} />
            <Tooltip content={<CustomTooltip />} />
            <Line type="monotone" dataKey="score" name="Score" stroke="#4285f4" strokeWidth={2} dot={{ r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

    </div>
  )
}
