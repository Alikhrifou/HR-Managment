import api from './axios'

export interface DrhDashboard {
  totalEmployees: number
  newHiresThisMonth: number
  pendingLeaveRequests: number
  approvedLeavesThisMonth: number
  employeesByDepartment: Record<string, number>
  lowBalanceEmployees: Array<{ employeeId: number; fullName: string; remainingDays: number }>
}

export interface DirectorDashboard {
  directorId: number
  teamSize: number
  pendingRequests: number
  teamMembers: Array<{
    employeeId: number
    fullName: string
    remainingDays: number
    pendingRequests: number
  }>
}

export interface EmployeeDashboard {
  employeeId: number
  fullName: string
  remainingDays: number
  accruedDays: number
  usedDays: number
  pendingRequests: number
  unreadNotifications: number
}

export const dashboardApi = {
  getDrhDashboard: () => api.get<DrhDashboard>('/api/dashboard/drh'),
  getDirectorDashboard: (directorId: number) =>
    api.get<DirectorDashboard>(`/api/dashboard/director/${directorId}`),
  getEmployeeDashboard: (employeeId: number) =>
    api.get<EmployeeDashboard>(`/api/dashboard/employee/${employeeId}`),
}
