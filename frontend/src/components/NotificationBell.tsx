import { useEffect, useState } from 'react'
import { Bell } from 'lucide-react'
import { notificationApi, type NotificationResponse } from '../api/notificationApi'

interface Props {
  employeeId: number
}

export default function NotificationBell({ employeeId }: Props) {
  const [unreadCount, setUnreadCount] = useState(0)
  const [open, setOpen] = useState(false)
  const [notifications, setNotifications] = useState<NotificationResponse[]>([])

  useEffect(() => {
    fetchUnreadCount()
    const interval = setInterval(fetchUnreadCount, 30000)
    return () => clearInterval(interval)
  }, [employeeId])

  const fetchUnreadCount = async () => {
    try {
      const res = await notificationApi.getUnreadCount(employeeId)
      setUnreadCount(res.data)
    } catch {
      // silent fail
    }
  }

  const handleOpen = async () => {
    setOpen(!open)
    if (!open) {
      try {
        const res = await notificationApi.getMyNotifications(employeeId)
        setNotifications(res.data.slice(0, 10))
      } catch {
        // silent fail
      }
    }
  }

  const handleMarkRead = async (id: number) => {
    try {
      await notificationApi.markAsRead(id, employeeId)
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)))
      setUnreadCount((c) => Math.max(0, c - 1))
    } catch {
      // silent fail
    }
  }

  return (
    <div className="relative">
      <button
        onClick={handleOpen}
        className="relative p-2 rounded-full hover:bg-gray-100 transition-colors"
      >
        <Bell size={20} className="text-gray-600" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white shadow-xl rounded-xl border z-50 overflow-hidden">
          <div className="p-3 border-b flex items-center justify-between">
            <span className="font-semibold text-sm">Notifications</span>
            <button
              onClick={async () => {
                await notificationApi.markAllAsRead(employeeId)
                setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })))
                setUnreadCount(0)
              }}
              className="text-xs text-blue-600 hover:underline"
            >
              Mark all read
            </button>
          </div>
          <div className="divide-y max-h-72 overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="p-4 text-sm text-gray-500 text-center">No notifications</p>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => !n.isRead && handleMarkRead(n.id)}
                  className={`p-3 cursor-pointer hover:bg-gray-50 transition-colors ${!n.isRead ? 'bg-blue-50' : ''}`}
                >
                  <p className={`text-sm font-medium ${!n.isRead ? 'text-blue-700' : 'text-gray-800'}`}>
                    {n.title}
                  </p>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">{n.message}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {new Date(n.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
