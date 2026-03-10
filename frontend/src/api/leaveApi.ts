import api from './axios'

export interface LeaveRequestCreate {
  startDate: string
  endDate: string
  employeeNote?: string
}

export interface LeaveRejectRequest {
  rejectionReason: string
}

export interface LeaveRequestResponse {
  id: number
  employeeId: number
  employeeName: string
  directorId: number | null
  directorName: string | null
  startDate: string
  endDate: string
  totalDays: number
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED'
  employeeNote: string | null
  rejectionReason: string | null
  createdAt: string
}

export interface CalendarEvent {
  id: number
  title: string
  start: string
  end: string
  status: string
}

export const leaveApi = {
  create: (employeeId: number, data: LeaveRequestCreate) =>
    api.post<LeaveRequestResponse>(`/api/leave-requests/employee/${employeeId}`, data),
  getMyRequests: (employeeId: number) =>
    api.get<LeaveRequestResponse[]>(`/api/leave-requests/my/${employeeId}`),
  getTeamRequests: (directorId: number) =>
    api.get<LeaveRequestResponse[]>(`/api/leave-requests/team/${directorId}`),
  getAll: () => api.get<LeaveRequestResponse[]>('/api/leave-requests'),
  getCalendar: (employeeId: number) =>
    api.get<CalendarEvent[]>(`/api/leave-requests/calendar/${employeeId}`),
  approve: (id: number) => api.put<LeaveRequestResponse>(`/api/leave-requests/${id}/approve`),
  reject: (id: number, data: LeaveRejectRequest) =>
    api.put<LeaveRequestResponse>(`/api/leave-requests/${id}/reject`, data),
  cancel: (id: number, employeeId: number) =>
    api.delete(`/api/leave-requests/${id}/cancel`, { params: { employeeId } }),
}
