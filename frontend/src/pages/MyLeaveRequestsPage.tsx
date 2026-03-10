import { useEffect, useState } from 'react'
import { useAppSelector } from '../store/hooks'
import { leaveApi, type LeaveRequestResponse } from '../api/leaveApi'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import StatusBadge from '../components/StatusBadge'
import LeaveCalendar from '../components/LeaveCalendar'

const schema = yup.object({
  startDate: yup.string().required('Start date is required'),
  endDate: yup.string().required('End date is required'),
  employeeNote: yup.string().optional(),
})

type FormData = yup.InferType<typeof schema>

export default function MyLeaveRequestsPage() {
  const { employeeId } = useAppSelector((s) => s.auth)
  const [requests, setRequests] = useState<LeaveRequestResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [calendarEvents, setCalendarEvents] = useState<any[]>([])

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: yupResolver(schema) })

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

  const onSubmit = async (data: FormData) => {
    if (!employeeId) return
    try {
      await leaveApi.create(employeeId, data)
      reset()
      setShowForm(false)
      fetchData()
    } catch (e: any) {
      setError('root', { message: e.response?.data?.message || 'Failed to submit leave request' })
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

  if (loading) return <div className="text-center py-10 text-gray-500">Loading...</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">My Leave Requests</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700"
        >
          {showForm ? 'Cancel' : '+ New Request'}
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">New Leave Request</h2>
          <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
              <input type="date" {...register('startDate')}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none" />
              {errors.startDate && <p className="text-red-500 text-xs mt-1">{errors.startDate.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
              <input type="date" {...register('endDate')}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none" />
              {errors.endDate && <p className="text-red-500 text-xs mt-1">{errors.endDate.message}</p>}
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Note (optional)</label>
              <textarea {...register('employeeNote')} rows={3}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none" />
            </div>
            {errors.root && <p className="text-red-500 text-sm md:col-span-2">{errors.root.message}</p>}
            <div className="md:col-span-2">
              <button type="submit" disabled={isSubmitting}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50">
                {isSubmitting ? 'Submitting...' : 'Submit Request'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Calendar */}
      <LeaveCalendar events={calendarEvents} />

      {/* Table */}
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-4 py-3 text-left font-medium text-gray-500">Start</th>
              <th className="px-4 py-3 text-left font-medium text-gray-500">End</th>
              <th className="px-4 py-3 text-left font-medium text-gray-500">Days</th>
              <th className="px-4 py-3 text-left font-medium text-gray-500">Status</th>
              <th className="px-4 py-3 text-left font-medium text-gray-500">Note</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {requests.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400">No requests yet</td></tr>
            ) : (
              requests.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3">{r.startDate}</td>
                  <td className="px-4 py-3">{r.endDate}</td>
                  <td className="px-4 py-3">{r.totalDays}</td>
                  <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                  <td className="px-4 py-3 text-gray-500 max-w-xs truncate">{r.employeeNote ?? '—'}</td>
                  <td className="px-4 py-3">
                    {(r.status === 'PENDING') && (
                      <button onClick={() => handleCancel(r.id)}
                        className="text-red-500 hover:underline text-xs">Cancel</button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
