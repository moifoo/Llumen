import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { taskTypeLabels } from '../utils/classifier'
import HistoryTable from '../components/HistoryTable'
import SwitchTable from '../components/SwitchTable'

export default function History() {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('prompts')
  const [logs, setLogs] = useState([])
  const [switches, setSwitches] = useState([])
  const [loading, setLoading] = useState(true)
  const [logsError, setLogsError] = useState(null)
  const [switchesError, setSwitchesError] = useState(null)

  const loadData = async () => {
    if (!user) return
    setLoading(true)
    setLogsError(null)
    setSwitchesError(null)
    
    try {
      const logsRes = await supabase.from('prompt_logs').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
      if (logsRes.error) throw logsRes.error
      setLogs(logsRes.data || [])
    } catch (err) {
      console.error('Error fetching prompt logs:', err)
      setLogsError('Failed to load prompt logs.')
      setLogs([])
    }

    try {
      const switchesRes = await supabase.from('model_switches').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
      if (switchesRes.error) throw switchesRes.error
      setSwitches(switchesRes.data || [])
    } catch (err) {
      console.error('Error fetching model switches:', err)
      setSwitchesError('Failed to load model switches.')
      setSwitches([])
    }

    setLoading(false)
  }

  useEffect(() => {
    loadData()
  }, [user])

  const handleExportCSV = () => {
    let dataToExport = []
    let filename = ''
    let csvContent = ''

    if (activeTab === 'prompts') {
      filename = 'llumen_prompts.csv'
      csvContent = 'Date,Prompt,Model,Tokens,Task Type,Cost (USD),Energy (kWh),CO2 (g),Water (ml),Score\n'
      if (logs && logs.length > 0) {
        logs.forEach(row => {
          if (!row) return
          const date = row.created_at ? new Date(row.created_at).toISOString().split('T')[0] : ''
          const promptSafe = row.prompt_text ? `"${row.prompt_text.replace(/"/g, '""')}"` : '""'
          const displayTask = taskTypeLabels[row.task_type] || row.task_type || ''
          csvContent += `${date},${promptSafe},${row.model_used || ''},${row.token_count || 0},${displayTask},${row.cost_usd || 0},${row.energy_kwh || 0},${row.co2_grams || 0},${row.water_ml || 0},${row.efficiency_score || 0}\n`
        })
      }
    } else {
      filename = 'llumen_switches.csv'
      csvContent = 'Date,Original Model,Switched To,Tokens,Cost Saved (USD),CO2 Saved (g),Energy Saved (kWh)\n'
      if (switches && switches.length > 0) {
        switches.forEach(row => {
          if (!row) return
          const date = row.created_at ? new Date(row.created_at).toISOString().split('T')[0] : ''
          csvContent += `${date},${row.original_model || ''},${row.switched_to_model || ''},${row.token_count || 0},${row.cost_saved_usd || 0},${row.co2_saved_grams || 0},${row.energy_saved_kwh || 0}\n`
        })
      }
    }

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', filename)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="border-b border-forest-light pb-6">
          <h1 className="text-5xl font-bebas text-white mb-2 tracking-wide uppercase">History Log</h1>
          <p className="text-xs text-gray-400 font-mono tracking-wide">Detailed records of your analyzed prompts and smarter model switches</p>
        </div>

        <div className="flex justify-between items-center">
          <div className="flex space-x-2 bg-forest-light border border-forest-lighter p-1 rounded-lg w-fit">
            <button
              onClick={() => setActiveTab('prompts')}
              className={`px-6 py-2 rounded-md font-mono tracking-widest text-[10px] uppercase transition-colors ${
                activeTab === 'prompts' 
                  ? 'bg-forest text-white' 
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Prompt Logs ({logs.length})
            </button>
            <button
              onClick={() => setActiveTab('switches')}
              className={`px-6 py-2 rounded-md font-mono tracking-widest text-[10px] uppercase transition-colors ${
                activeTab === 'switches' 
                  ? 'bg-forest text-white' 
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Switch Log ({switches.length})
            </button>
          </div>

          <button
            onClick={handleExportCSV}
            className="bg-forest-light hover:bg-forest-lighter border border-forest-lighter px-4 py-2 rounded text-gray-400 hover:text-acid font-mono text-[10px] uppercase tracking-widest transition-colors flex items-center"
          >
            Export to CSV
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-acid"></div></div>
        ) : (
          <div className="animate-in fade-in duration-300">
            {activeTab === 'prompts' ? (
              <>
                {logsError && <div className="text-red-400 p-4 bg-red-400/10 border border-red-500/50 rounded-lg mb-4 text-xs font-mono">{logsError}</div>}
                {!logs || logs.length === 0 ? (
                  <div className="text-center py-12 bg-forest-light border border-forest-lighter rounded-xl">
                    <p className="text-gray-400 font-mono text-xs tracking-widest uppercase">No prompts logged yet.</p>
                  </div>
                ) : (
                  <HistoryTable logs={logs} onLogDeleted={loadData} />
                )}
              </>
            ) : (
              <>
                {switchesError && <div className="text-red-400 p-4 bg-red-400/10 border border-red-500/50 rounded-lg mb-4 text-xs font-mono">{switchesError}</div>}
                {!switches || switches.length === 0 ? (
                  <div className="text-center py-12 bg-forest-light border border-forest-lighter rounded-xl">
                    <p className="text-gray-400 font-mono text-xs tracking-widest uppercase">No switches logged yet.</p>
                  </div>
                ) : (
                  <SwitchTable switches={switches} />
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
