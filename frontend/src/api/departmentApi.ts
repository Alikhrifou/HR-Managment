import api from './axios'

export interface Department {
  id: number
  name: string
  description?: string
  managerId?: number
  managerName?: string
  employeeCount: number
}

export interface DepartmentRequest {
  name: string
  description?: string
  managerId?: number
}

export type DepartmentResponse = Department

export const departmentApi = {
  getAll: () => api.get<Department[]>('/api/departments'),
  getById: (id: number) => api.get<Department>(`/api/departments/${id}`),
  create: (data: DepartmentRequest) => api.post<Department>('/api/departments', data),
  update: (id: number, data: DepartmentRequest) => api.put<Department>(`/api/departments/${id}`, data),
  delete: (id: number) => api.delete(`/api/departments/${id}`),
}
