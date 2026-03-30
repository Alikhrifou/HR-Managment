import { useEffect, useState } from 'react'
import { useAppSelector } from '../store/hooks'
import { useNavigate } from 'react-router-dom'
import { leaveApi, type LeaveRequestResponse } from '../api/leaveApi'
import LeaveCalendar from '../components/LeaveCalendar'
import LeaveRequestFormModal from '../components/LeaveRequestFormModal'
import { Clock, CheckCircle2, XCircle, PlusCircle } from 'lucide-react'

export default function MyLeaveRequestsPage() {
  const navigate = useNavigate()
  const { employeeId, role } = useAppSelector((s) => s.auth)
  const [requests, setRequests] = useState<LeaveRequestResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [calendarEvents, setCalendarEvents] = useState<any[]>([])

  // DRH should not access this page - redirect to leave management
  useEffect(() => {
    if (role === 'DRH') {
      navigate('/leave-requests/review', { replace: true })
    }
  }, [role, navigate])

  useEffect(() => {
    if (!employeeId) return
    fetchData()
  }, [employeeId])

  const fetchData = async () => {
    if (!employeeId) return
    try {
      const [reqRes, calRes] = await Promise.all([
        leaveApi.getMyRequests(employeeId),
        leaveApi.getCalendar(employeeId),
      ])
      setRequests(reqRes.data)
      setCalendarEvents(calRes.data)
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = async (id: number) => {
    if (!employeeId || !confirm('Cancel this leave request?')) return
    try {
      await leaveApi.cancel(id, employeeId)
      fetchData()
    } catch {
      // silent
    }
  }

  const statusBadge = (status: LeaveRequestResponse['status']) => {
    const cfg = {
      PENDING: {
        icon: <Clock size={11} />,
        cls: 'bg-orange-50 text-orange-500 border border-orange-200',
        label: 'pending',
      },
      APPROVED: {
        icon: <CheckCircle2 size={11} />,
        cls: 'bg-green-50 text-green-600 border border-green-200',
        label: 'approved',
      },
      REJECTED: {
        icon: <XCircle size={11} />,
        cls: 'bg-red-50 text-red-500 border border-red-200',
        label: 'rejected',
      },
      CANCELLED: {
        icon: <XCircle size={11} />,
        cls: 'bg-gray-100 text-gray-500 border border-gray-200',
        label: 'cancelled',
      },
    }
    const { icon, cls, label } = cfg[status] ?? cfg.PENDING
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${cls}`}>
        {icon} {label}
      </span>
    )
  }

  if (loading) return <div className="text-center py-10 text-gray-400">Loading...</div>

  return (
    <div className="space-y-4 p-3!">
      {/* Header */}
      <div className="flex items-start justify-between p-3!">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mes demandes de congé</h1>
          <p className="text-sm text-gray-400 mt-0.5">Consultez votre historique de congés et soumettez de nouvelles demandes</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex p-3! cursor-pointer items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors shrink-0"
        >
          <PlusCircle size={16} />
          <span className="hidden sm:inline">Nouvelle demande</span>
          <span className="sm:hidden">Nouvelle</span>
        </button>
      </div>

      {/* Leave request modal */}
      {employeeId && (
        <LeaveRequestFormModal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          employeeId={employeeId}
          onCreated={() => { setShowModal(false); fetchData() }}
        />
      )}

      {/* Calendar */}
      <section className='p-3!'>
      <LeaveCalendar events={calendarEvents} />
      </section>

      {/* Requests table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden p-4! my-3!">
        <div className="px-6 py-4 border-b border-gray-100 mb-4!">
          <p className="font-semibold text-gray-900">Historique des demandes</p>
          <p className="text-xs text-gray-400">{requests.length} demande(s) au total</p>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                {['Date de début', 'Date de fin', 'Jours', 'Statut', 'Note', ''].map((h) => (
                  <th
                    key={h}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {requests.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-gray-400 p-3!">
                    Aucune demande de congé pour le moment
                  </td>
                </tr>
              ) : (
                requests.map((r) => (
                  <tr key={r.id} className="hover:bg-gray-50 transition-colors p-3!">
                    <td className="px-6 py-4 text-gray-700 p-3!">{r.startDate}</td>
                    <td className="px-6 py-4 text-gray-700">{r.endDate}</td>
                    <td className="px-6 py-4 font-medium text-gray-900">{r.totalDays}</td>
                    <td className="px-6 py-4">{statusBadge(r.status)}</td>
                    <td className="px-6 py-4 text-gray-500 max-w-50 truncate">
                      {r.employeeNote ?? '—'}
                    </td>
                    <td className="px-6 py-4">
                      {r.status === 'PENDING' && (
                        <button
                          onClick={() => handleCancel(r.id)}
                          className="text-xs font-medium text-red-400 hover:text-red-600 transition-colors cursor-pointer"
                        >
                          Annuler
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
