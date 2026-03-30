import api from './axios'
import type { Role } from '../store/authSlice'

export interface Employee {
  id: number
  employeeCode: string
  firstName: string
  lastName: string
  email: string
  phone?: string
  position?: string
  hireDate?: string
  salary?: number
  status: 'ACTIVE' | 'ON_LEAVE' | 'TERMINATED' | 'RESIGNED'
  departmentId?: number
  departmentName?: string
}

export interface EmployeeResponse {
  id: number
  employeeCode: string
  firstName: string
  lastName: string
  email: string
  phone?: string
  departmentId?: number
  departmentName?: string
  employmentStatus?: string
  status?: 'ACTIVE' | 'ON_LEAVE' | 'TERMINATED' | 'RESIGNED'
  hireDate?: string
  position?: string
  salary?: number
  dateOfBirth?: string
  nationality?: string
  gender?: string
  maritalStatus?: string
  nationalIdNumber?: string
  personalEmail?: string
  emergencyContactName?: string
  emergencyContactRelation?: string
  emergencyContactPhone?: string
  contractType?: string
  startDate?: string
  profilePhotoUrl?: string
  directorId?: number
  directorName?: string
  userId?: number
  role?: Role
  createdAt?: string
}

export interface EmployeeRequest {
  firstName: string
  lastName: string
  email: string
  phone?: string
  position?: string
  hireDate?: string
  salary?: number
  status?: string
  departmentId?: number
  role?: Role
  directorId?: number
  dateOfBirth?: string
  nationality?: string
  gender?: string
  maritalStatus?: string
  nationalIdNumber?: string
  personalEmail?: string
  emergencyContactName?: string
  emergencyContactRelation?: string
  emergencyContactPhone?: string
  contractType?: string
  startDate?: string
  annualVacationDays?: number
  initialPassword?: string
}

export const employeeApi = {
  getAll: () => api.get<EmployeeResponse[]>('/api/employees'),
  getById: (id: number) => api.get<EmployeeResponse>(`/api/employees/${id}`),
  getDirectors: () => api.get<EmployeeResponse[]>('/api/employees/directors'),
  create: (data: EmployeeRequest) => api.post<EmployeeResponse>('/api/employees', data),
  update: (id: number, data: EmployeeRequest) => api.put<EmployeeResponse>(`/api/employees/${id}`, data),
  delete: (id: number) => api.delete(`/api/employees/${id}`),
}
