import React from 'react'
import { useState } from 'react'
import { ChevronDown, ChevronUp, Trash2, Download } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { taskTypeLabels } from '../utils/classifier'

export default function HistoryTable({ logs, onLogDeleted }) {
  const [expandedId, setExpandedId] = useState(null)
  const [filterModel, setFilterModel] = useState('All')
  const [filterTask, setFilterTask] = useState('All')
  const [searchTerm, setSearchTerm] = useState('')
  const [page, setPage] = useState(1)
  const rowsPerPage = 20

  if (!logs) return null

  // Extract unique models and tasks for filters
  const models = ['All', ...new Set(logs.map(l => l.model_used))]
  const tasks = ['All', ...new Set(logs.map(l => l.task_type))]

  // Apply filters
  const filteredLogs = logs.filter(l => {
    if (filterModel !== 'All' && l.model_used !== filterModel) return false
    if (filterTask !== 'All' && l.task_type !== filterTask) return false
    if (searchTerm && !l.prompt_text.toLowerCase().includes(searchTerm.toLowerCase())) return false
    return true
  })

  // Pagination
  const totalPages = Math.ceil(filteredLogs.length / rowsPerPage)
  const paginatedLogs = filteredLogs.slice((page - 1) * rowsPerPage, page * rowsPerPage)

  const handleDelete = async (id, e) => {
    e.stopPropagation()
    if (!window.confirm('Delete this log?')) return
    try {
      const { error } = await supabase.from('prompt_logs').delete().eq('id', id)
      if (!error && onLogDeleted) onLogDeleted()
    } catch (err) {
      console.error('Error deleting log', err)
    }
  }

  const exportCSV = () => {
    const headers = ['Date', 'Prompt', 'Model', 'Task Type', 'Tokens', 'Efficiency Score', 'Cost (USD)', 'Energy (kWh)', 'CO2 (g)', 'Water (ml)']
    const csvContent = [
      headers.join(','),
      ...filteredLogs.map(l => [
        `"${new Date(l.created_at).toISOString()}"`,
        `"${l.prompt_text.replace(/"/g, '""')}"`,
        `"${l.model_used}"`,
        `"${taskTypeLabels[l.task_type] || l.task_type}"`,
        l.token_count,
        l.efficiency_score,
        l.cost_usd,
        l.energy_kwh,
        l.co2_grams,
        l.water_ml
      ].join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', 'llumen_history.csv')
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="bg-[#163229] border border-[#2a5245] rounded-xl overflow-hidden">
      
      {/* Filters & Actions */}
      <div className="p-4 border-b border-[#2a5245] flex flex-col md:flex-row gap-4 justify-between items-center bg-[#0d1f1a]">
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <input 
            type="text" 
            placeholder="Search prompt..." 
            className="bg-[#163229] border border-[#2a5245] rounded-lg px-3 py-2 text-sm text-white focus:border-[#7fff00] focus:outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <select 
            className="bg-[#163229] border border-[#2a5245] rounded-lg px-3 py-2 text-sm text-white focus:border-[#7fff00] focus:outline-none"
            value={filterModel}
            onChange={(e) => setFilterModel(e.target.value)}
          >
            {models.map(m => <option key={m} value={m}>{m === 'All' ? 'All Models' : m}</option>)}
          </select>
          <select 
            className="bg-[#163229] border border-[#2a5245] rounded-lg px-3 py-2 text-sm text-white focus:border-[#7fff00] focus:outline-none"
            value={filterTask}
            onChange={(e) => setFilterTask(e.target.value)}
          >
            {tasks.map(t => <option key={t} value={t}>{t === 'All' ? 'All Tasks' : (taskTypeLabels[t] || t)}</option>)}
          </select>
        </div>
        <button 
          onClick={exportCSV}
          className="flex items-center text-sm bg-[#2a5245] hover:bg-[#326152] text-white px-3 py-2 rounded-lg transition-colors whitespace-nowrap"
        >
          <Download className="w-4 h-4 mr-2" /> Export CSV
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-gray-300">
          <thead className="bg-[#0d1f1a] text-xs uppercase text-gray-400 border-b border-[#2a5245]">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Prompt</th>
              <th className="px-4 py-3">Model</th>
              <th className="px-4 py-3 text-center">Score</th>
              <th className="px-4 py-3 text-right">CO₂</th>
              <th className="px-4 py-3 text-right">Cost</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {paginatedLogs.length === 0 ? (
              <tr><td colSpan="7" className="text-center py-8 text-gray-500">No logs found.</td></tr>
            ) : paginatedLogs.map((log) => (
              <React.Fragment key={log.id}>
                <tr 
                  className={`border-b border-[#2a5245]/50 hover:bg-[#2a5245]/30 cursor-pointer transition-colors ${expandedId === log.id ? 'bg-[#2a5245]/20' : ''}`}
                  onClick={() => setExpandedId(expandedId === log.id ? null : log.id)}
                >
                  <td className="px-4 py-3 whitespace-nowrap font-mono text-xs">{new Date(log.created_at).toLocaleDateString()}</td>
                  <td className="px-4 py-3 max-w-[200px] truncate">{log.prompt_text}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="bg-[#2a5245] px-2 py-1 rounded text-xs">{log.model_used}</span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`font-mono font-bold ${log.efficiency_score > 70 ? 'text-green-500' : log.efficiency_score > 40 ? 'text-yellow-500' : 'text-red-500'}`}>
                      {log.efficiency_score}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs text-[#7fff00]">{log.co2_grams.toFixed(4)}g</td>
                  <td className="px-4 py-3 text-right font-mono text-xs">${log.cost_usd.toFixed(4)}</td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={(e) => handleDelete(log.id, e)} className="text-gray-500 hover:text-red-500 mr-2 p-1">
                      <Trash2 className="w-4 h-4" />
                    </button>
                    {expandedId === log.id ? <ChevronUp className="w-4 h-4 inline" /> : <ChevronDown className="w-4 h-4 inline" />}
                  </td>
                </tr>
                {expandedId === log.id && (
                  <tr className="bg-[#0d1f1a]">
                    <td colSpan="7" className="px-6 py-4">
                      <div className="text-white mb-4 whitespace-pre-wrap font-mono text-sm bg-[#163229] p-4 rounded-lg border border-[#2a5245]">
                        {log.prompt_text}
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                        <div><span className="text-gray-500 block mb-1">Task Type</span><span className="text-white">{taskTypeLabels[log.task_type] || log.task_type}</span></div>
                        <div><span className="text-gray-500 block mb-1">Tokens</span><span className="font-mono text-white">{log.token_count}</span></div>
                        <div><span className="text-gray-500 block mb-1">Energy (kWh)</span><span className="font-mono text-[#7fff00]">{log.energy_kwh.toFixed(6)}</span></div>
                        <div><span className="text-gray-500 block mb-1">Water (ml)</span><span className="font-mono text-[#7fff00]">{log.water_ml.toFixed(4)}</span></div>
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
      
      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="p-4 border-t border-[#2a5245] flex justify-between items-center bg-[#0d1f1a]">
          <button 
            disabled={page === 1}
            onClick={() => setPage(p => p - 1)}
            className="text-sm bg-[#163229] border border-[#2a5245] px-3 py-1 rounded disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-sm text-gray-400">Page {page} of {totalPages}</span>
          <button 
            disabled={page === totalPages}
            onClick={() => setPage(p => p + 1)}
            className="text-sm bg-[#163229] border border-[#2a5245] px-3 py-1 rounded disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  )
}
