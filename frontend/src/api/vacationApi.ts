import api from './axios'

export interface VacationBalance {
  employeeId: number
  employeeName: string
  year: number
  annualDays: number
  accruedDays: number
  usedDays: number
  remainingDays: number
}

export interface VacationPolicyRequest {
  employeeId: number
  annualDays: number
}

export const vacationApi = {
  getBalance: (employeeId: number, year?: number) =>
    api.get<VacationBalance>(`/api/vacation/balance/${employeeId}`, { params: year ? { year } : {} }),
  setPolicy: (data: VacationPolicyRequest) => api.post('/api/vacation/policy', data),
}
