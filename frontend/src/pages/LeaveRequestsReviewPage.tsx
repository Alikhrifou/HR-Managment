import { useEffect, useState } from 'react'
import { useAppSelector } from '../store/hooks'
import { leaveApi, type LeaveRequestResponse } from '../api/leaveApi'
import { Clock, CheckCircle2 } from 'lucide-react'
import Modal from '../components/Modal'

export default function LeaveRequestsReviewPage() {
  const { role, employeeId } = useAppSelector((s) => s.auth)
  const [requests, setRequests] = useState<LeaveRequestResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [rejectId, setRejectId] = useState<number | null>(null)
  const [rejectReason, setRejectReason] = useState('')

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      if (role === 'DRH') {
        const res = await leaveApi.getAll()
        setRequests(res.data)
      } else if (role === 'DIRECTOR' && employeeId) {
        const res = await leaveApi.getTeamRequests(employeeId)
        setRequests(res.data)
      }
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (id: number) => {
    try {
      await leaveApi.approve(id)
      fetchData()
    } catch {
      alert('Failed to approve')
    }
  }

  const handleReject = async () => {
    if (!rejectId || !rejectReason.trim()) return
    try {
      await leaveApi.reject(rejectId, { rejectionReason: rejectReason })
      setRejectId(null)
      setRejectReason('')
      fetchData()
    } catch {
      alert('Failed to reject')
    }
  }

  const statusBadge = (status: string) => {
    if (status === 'PENDING')
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-orange-50 text-orange-500 border border-orange-200">
          <Clock size={11} /> pending
        </span>
      )
    if (status === 'APPROVED')
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-green-50 text-green-600 border border-green-200">
          <CheckCircle2 size={11} /> approved
        </span>
      )
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-red-50 text-red-500 border border-red-200">
        {status.toLowerCase()}
      </span>
    )
  }

  if (loading) return <div className="text-center py-10 text-gray-400">Loading...</div>

  return (
    <div className="space-y-4">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Gestion des congés</h1>
        <p className="text-sm text-gray-400 mt-0.5">Revoir et gérer les demandes de congé</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
        {/* Table header */}
        <div className="px-6 py-4 border-b border-gray-100">
          <p className="font-semibold text-gray-900">Toutes les demandes de congé</p>
          <p className="text-xs text-gray-400">{requests.length} demande(s) au total</p>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="border-b border-gray-100">
                {['Employé', 'Type', 'Date de début', 'Date de fin', 'Jours', 'Raison', 'Statut', 'Actions'].map((h) => (
                  <th key={h} className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {requests.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-10 text-gray-400">Aucune demande de congé</td>
                </tr>
              ) : (
                requests.map((r) => (
                  <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-sm font-semibold text-gray-900">{r.employeeName}</td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 text-xs font-medium bg-gray-100 text-gray-700 rounded-md">
                        {'Vacances'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{r.startDate}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{r.endDate}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{r.totalDays}</td>
                    <td className="px-6 py-4 text-sm text-gray-500 max-w-[180px] truncate">
                      {r.employeeNote ?? '—'}
                    </td>
                    <td className="px-6 py-4">{statusBadge(r.status)}</td>
                    <td className="px-6 py-4">
                      {r.status === 'PENDING' && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleApprove(r.id)}
                            className="px-3 py-1.5 text-xs font-medium border border-green-500 text-green-600 rounded-lg hover:bg-green-50 transition-colors cursor-pointer"
                          >
                            Approuver
                          </button>
                          <button
                            onClick={() => setRejectId(r.id)}
                            className="px-3 py-1.5 text-xs font-medium border border-red-400 text-red-500 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                          >
                            Rejeter
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Reject Modal */}
      <Modal
        isOpen={!!rejectId}
        onClose={() => { setRejectId(null); setRejectReason('') }}
        title="Rejeter la demande de congé"
        description="Veuillez fournir une raison pour rejeter cette demande."
        size="sm"
      >
        <textarea
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
          placeholder="Raison du rejet..."
          rows={3}
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-400 focus:outline-none resize-none mb-4"
        />
        <div className="flex gap-3 justify-end">
          <button
            onClick={() => { setRejectId(null); setRejectReason('') }}
            className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors cursor-pointer"
          >
            Annuler
          </button>
          <button
            onClick={handleReject}
            className="px-4 py-2 text-sm font-medium bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors cursor-pointer"
          >
            Confirmer le rejet
          </button>
        </div>
      </Modal>
    </div>
  )
}
