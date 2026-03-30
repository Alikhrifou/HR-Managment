import { useEffect, useState } from 'react'
import { useAppSelector } from '../store/hooks'
import { notificationApi, type NotificationResponse } from '../api/notificationApi'
import StatusBadge from '../components/StatusBadge'

export default function NotificationsInboxPage() {
  const { employeeId } = useAppSelector((s) => s.auth)
  const [notifications, setNotifications] = useState<NotificationResponse[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!employeeId) return
    fetchData()
  }, [employeeId])

  const fetchData = async () => {
    if (!employeeId) return
    try {
      const res = await notificationApi.getMyNotifications(employeeId)
      setNotifications(res.data)
    } finally {
      setLoading(false)
    }
  }

  const handleMarkRead = async (id: number) => {
    if (!employeeId) return
    await notificationApi.markAsRead(id, employeeId)
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)))
  }

  const handleMarkAll = async () => {
    if (!employeeId) return
    await notificationApi.markAllAsRead(employeeId)
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })))
  }

  if (loading) return <div className="text-center py-10 text-gray-500">Loading...</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Notifications</h1>
        <button onClick={handleMarkAll}
          className="text-sm text-blue-600 hover:underline cursor-pointer">Marquer tout comme lu</button>
      </div>

      <div className="bg-white rounded-xl shadow divide-y">
        {notifications.length === 0 ? (
          <p className="px-6 py-8 text-center text-gray-400">Aucune notification</p>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              onClick={() => !n.isRead && handleMarkRead(n.id)}
              className={`p-4 cursor-pointer hover:bg-gray-50 transition-colors ${!n.isRead ? 'bg-blue-50 border-l-4 border-blue-500' : ''}`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`font-semibold text-sm ${!n.isRead ? 'text-blue-700' : 'text-gray-800'}`}>
                      {n.title}
                    </span>
                    <StatusBadge status={n.type} />
                  </div>
                  <p className="text-sm text-gray-600">{n.message}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {new Date(n.createdAt).toLocaleString()}
                    {n.senderName && ` • De: ${n.senderName}`}
                  </p>
                </div>
                {!n.isRead && (
                  <span className="w-2.5 h-2.5 bg-blue-500 rounded-full mt-1 shrink-0" />
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
