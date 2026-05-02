import { useState } from 'react'
import { Download } from 'lucide-react'

export default function SwitchTable({ switches }) {
  const [page, setPage] = useState(1)
  const rowsPerPage = 20

  if (!switches || switches.length === 0) return (
    <div className="text-center py-12 bg-[#163229] border border-[#2a5245] rounded-xl text-gray-400">
      No switches recorded yet. Run the calculator and switch to a greener model to see data here.
    </div>
  )

  const totalPages = Math.ceil(switches.length / rowsPerPage)
  const paginatedSwitches = switches.slice((page - 1) * rowsPerPage, page * rowsPerPage)

  const exportCSV = () => {
    const headers = ['Date', 'Original Model', 'Switched To', 'Tokens', 'Cost Saved (USD)', 'Energy Saved (kWh)', 'CO2 Saved (g)', 'Water Saved (ml)']
    const csvContent = [
      headers.join(','),
      ...switches.map(s => [
        `"${new Date(s.created_at).toISOString()}"`,
        `"${s.original_model}"`,
        `"${s.switched_to_model}"`,
        s.token_count,
        s.cost_saved_usd,
        s.energy_saved_kwh,
        s.co2_saved_grams,
        s.water_saved_ml
      ].join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', 'llumen_switches.csv')
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="bg-[#163229] border border-[#2a5245] rounded-xl overflow-hidden">
      <div className="p-4 border-b border-[#2a5245] flex justify-end bg-[#0d1f1a]">
        <button 
          onClick={exportCSV}
          className="flex items-center text-sm bg-[#2a5245] hover:bg-[#326152] text-white px-3 py-2 rounded-lg transition-colors"
        >
          <Download className="w-4 h-4 mr-2" /> Export CSV
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-gray-300">
          <thead className="bg-[#0d1f1a] text-xs uppercase text-gray-400 border-b border-[#2a5245]">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Original Model</th>
              <th className="px-4 py-3">Switched To</th>
              <th className="px-4 py-3 text-right">Cost Saved</th>
              <th className="px-4 py-3 text-right">CO₂ Saved</th>
              <th className="px-4 py-3 text-right">Energy Saved</th>
            </tr>
          </thead>
          <tbody>
            {paginatedSwitches.map((s) => (
              <tr key={s.id} className="border-b border-[#2a5245]/50 hover:bg-[#2a5245]/30 transition-colors">
                <td className="px-4 py-3 whitespace-nowrap font-mono text-xs">{new Date(s.created_at).toLocaleDateString()}</td>
                <td className="px-4 py-3">
                  <span className="bg-[#2a5245]/50 text-gray-400 px-2 py-1 rounded text-xs">{s.original_model}</span>
                </td>
                <td className="px-4 py-3">
                  <span className="bg-[#7fff00]/20 text-[#7fff00] border border-[#7fff00]/30 px-2 py-1 rounded text-xs">
                    {s.switched_to_model}
                  </span>
                </td>
                <td className="px-4 py-3 text-right font-mono text-xs text-[#7fff00]">${s.cost_saved_usd.toFixed(6)}</td>
                <td className="px-4 py-3 text-right font-mono text-xs text-[#7fff00]">{s.co2_saved_grams.toFixed(4)}g</td>
                <td className="px-4 py-3 text-right font-mono text-xs text-[#7fff00]">{s.energy_saved_kwh.toFixed(6)}kWh</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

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
