import { useState } from 'react'
import { reportApi, downloadBlob } from '../api/reportApi'
import { FileSpreadsheet, FileText, Download } from 'lucide-react'

export default function ReportsPage() {
  const [loading, setLoading] = useState<string | null>(null)
  const [leavesStart, setLeavesStart] = useState('')
  const [leavesEnd, setLeavesEnd] = useState('')

  const handleExport = async (type: string) => {
    setLoading(type)
    try {
      let res
      switch (type) {
        case 'employees-xlsx':
          res = await reportApi.exportEmployeesExcel()
          downloadBlob(res.data as Blob, 'employees.xlsx')
          break
        case 'employees-pdf':
          res = await reportApi.exportEmployeesPdf()
          downloadBlob(res.data as Blob, 'employees.pdf')
          break
        case 'leaves-xlsx':
          if (!leavesStart || !leavesEnd) {
            alert('Please select a date range for the leave report')
            return
          }
          res = await reportApi.exportLeavesExcel(leavesStart, leavesEnd)
          downloadBlob(res.data as Blob, 'leave-requests.xlsx')
          break
      }
    } catch {
      alert('Failed to generate report')
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Rapports</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Employee Reports */}
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">Rapports des employés</h2>
          <div className="space-y-3">
            <button
              onClick={() => handleExport('employees-xlsx')}
              disabled={loading === 'employees-xlsx'}
              className="w-full flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 cursor-pointer"
            >
              <FileSpreadsheet size={20} className="text-green-600" />
              <div className="text-left">
                <p className="text-sm font-medium text-gray-800">Liste des employés (Excel)</p>
                <p className="text-xs text-gray-500">Télécharger en .xlsx</p>
              </div>
              {loading === 'employees-xlsx' ? (
                <span className="ml-auto text-xs text-gray-400">Génération...</span>
              ) : (
                <Download size={16} className="ml-auto text-gray-400" />
              )}
            </button>

            <button
              onClick={() => handleExport('employees-pdf')}
              disabled={loading === 'employees-pdf'}
              className="w-full flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 cursor-pointer"
            >
              <FileText size={20} className="text-red-600" />
              <div className="text-left">
                <p className="text-sm font-medium text-gray-800">Liste des employés (PDF)</p>
                <p className="text-xs text-gray-500">Télécharger en .pdf</p>
              </div>
              {loading === 'employees-pdf' ? (
                <span className="ml-auto text-xs text-gray-400">Génération...</span>
              ) : (
                <Download size={16} className="ml-auto text-gray-400" />
              )}
            </button>
          </div>
        </div>

        {/* Leave Reports */}
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">Rapports des congés</h2>
          <div className="space-y-3 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date de début</label>
              <input
                type="date"
                value={leavesStart}
                onChange={(e) => setLeavesStart(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date de fin</label>
              <input
                type="date"
                value={leavesEnd}
                onChange={(e) => setLeavesEnd(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <button
            onClick={() => handleExport('leaves-xlsx')}
            disabled={loading === 'leaves-xlsx'}
            className="w-full flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 cursor-pointer"
          >
            <FileSpreadsheet size={20} className="text-green-600" />
            <div className="text-left">
              <p className="text-sm font-medium text-gray-800">Demandes de congés (Excel)</p>
              <p className="text-xs text-gray-500">Télécharger en .xlsx</p>
            </div>
            {loading === 'leaves-xlsx' ? (
              <span className="ml-auto text-xs text-gray-400">Génération...</span>
            ) : (
              <Download size={16} className="ml-auto text-gray-400" />
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
