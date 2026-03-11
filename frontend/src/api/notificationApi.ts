import api from './axios'

export interface NotificationRequest {
  title: string
  message: string
  type: 'ANNOUNCEMENT' | 'ALERT' | 'REMINDER'
  targetType: 'ALL' | 'DEPARTMENT' | 'INDIVIDUAL'
  targetId?: number
}

export interface NotificationResponse {
  id: number
  title: string
  message: string
  type: string
  targetType: string
  senderName: string | null
  isRead: boolean
  readAt: string | null
  createdAt: string
}

export const notificationApi = {
  send: (data: NotificationRequest) => api.post<NotificationResponse>('/api/notifications', data),
  getMyNotifications: (employeeId: number) =>
    api.get<NotificationResponse[]>(`/api/notifications/my/${employeeId}`),
  markAsRead: (notificationId: number, employeeId: number) =>
    api.put(`/api/notifications/${notificationId}/read`, null, { params: { employeeId } }),
  markAllAsRead: (employeeId: number) =>
    api.put(`/api/notifications/read-all/${employeeId}`),
  getUnreadCount: (employeeId: number) =>
    api.get<number>(`/api/notifications/unread-count/${employeeId}`),
}
