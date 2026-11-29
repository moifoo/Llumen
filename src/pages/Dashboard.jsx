import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import StatCard from '../components/StatCard'
import { DashboardCharts } from '../components/DashboardCharts'
import { Link } from 'react-router-dom'
import { Hash, DollarSign, ArrowDown, ShieldCheck, Flame, Layers } from 'lucide-react'

export default function Dashboard() {
  const { user } = useAuth()
  const [logs, setLogs] = useState([])
  const [switches, setSwitches] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      if (!user) return
      setLoading(true)
      
      const [logsRes, switchesRes] = await Promise.all([
        supabase.from('prompt_logs').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
        supabase.from('model_switches').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
      ])

      setLogs(logsRes.data || [])
      setSwitches(switchesRes.data || [])
      setLoading(false)
    }

    loadData()
  }, [user])

  if (loading) {
    return <div className="min-h-[50vh] flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#7fff00]"></div></div>
  }

  // Calculate totals (all exact: they come from saved token counts and listed prices)
  const totalPrompts = logs.length
  const totalCost = logs.reduce((acc, log) => acc + (log.cost_usd || 0), 0)
  const totalTokens = logs.reduce((acc, log) => acc + (log.token_count || 0), 0)

  const totalCostSaved = switches.reduce((acc, s) => acc + (s.cost_saved_usd || 0), 0)

  // Calculate streak (consecutive days with at least one log, backwards from today)
  let streak = 0
  const today = new Date().toISOString().split('T')[0]
  const logDates = new Set(logs.map(l => new Date(l.created_at).toISOString().split('T')[0]))
  
  let checkDate = new Date()
  while (true) {
    const dStr = checkDate.toISOString().split('T')[0]
    if (logDates.has(dStr)) {
      streak++
      checkDate.setDate(checkDate.getDate() - 1)
    } else {
      if (dStr === today && streak === 0) {
        // if today is missing, check yesterday before breaking
        checkDate.setDate(checkDate.getDate() - 1)
        if (logDates.has(checkDate.toISOString().split('T')[0])) {
          streak++
          checkDate.setDate(checkDate.getDate() - 1)
          continue
        }
      }
      break
    }
  }

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-end gap-4 border-b border-forest-light pb-6">
          <div>
            <h1 className="text-5xl font-bebas text-white mb-2 tracking-wide uppercase">Your Dashboard</h1>
            <p className="text-gray-400 font-mono text-xs tracking-wide">Track your AI spend and token usage over time.</p>
          </div>
          <div className="flex space-x-4">
            <div className="bg-forest-light border border-forest-lighter px-4 py-2 rounded flex items-center">
              <Flame className={`w-4 h-4 mr-2 ${streak > 0 ? 'text-orange-500' : 'text-gray-500'}`} />
              <span className="text-white font-bold font-mono text-sm">{streak}</span>
              <span className="text-gray-400 text-[10px] uppercase tracking-widest ml-1">Day Streak</span>
            </div>
            <Link to="/calculator" className="bg-acid hover:bg-acid-dark text-forest px-4 py-2 rounded font-bold transition-colors text-xs font-mono tracking-widest uppercase flex items-center">
              New Prompt
            </Link>
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-bebas text-white mb-4 tracking-wide">Total Usage</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatCard title="Total Prompts" value={totalPrompts} icon={Hash} />
            <StatCard title="Total Cost" value={`$${totalCost.toFixed(4)}`} icon={DollarSign} />
            <StatCard title="Total Tokens" value={totalTokens.toLocaleString()} icon={Layers} />
          </div>
        </div>

        {switches.length > 0 && (
          <div className="bg-acid/5 border border-acid/20 rounded-xl p-6 relative overflow-hidden">
            <div className="absolute -right-10 -top-10 w-40 h-40 bg-acid/10 rounded-full blur-3xl"></div>
            <h2 className="text-2xl font-bebas text-acid mb-4 flex items-center tracking-wide">
              <ShieldCheck className="w-5 h-5 mr-2" /> Your Savings
            </h2>
            <p className="text-xs text-gray-400 mb-6 font-mono tracking-wide">
              You logged <span className="font-bold text-white">{switches.length}</span> switch{switches.length === 1 ? '' : 'es'} to a cheaper model.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <StatCard title="Cost Saved" value={`$${totalCostSaved.toFixed(4)}`} icon={ArrowDown} highlight />
              <StatCard title="Switches Logged" value={switches.length} icon={ShieldCheck} highlight />
            </div>
          </div>
        )}

        <DashboardCharts logs={logs} switches={switches} />
        
      </div>
    </div>
  )
}
