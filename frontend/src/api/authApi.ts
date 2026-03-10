import api from './axios'
import type { Role } from '../store/authSlice'

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  firstName: string
  lastName: string
  email: string
  password: string
  role: Role
}

export interface AuthResponse {
  token: string
  refreshToken: string
  email: string
  firstName: string
  lastName: string
  role: Role
  employeeId: number | null
  forcePasswordChange: boolean
}

export const authApi = {
  login: (data: LoginRequest) => api.post<AuthResponse>('/api/auth/login', data),
  register: (data: RegisterRequest) => api.post<AuthResponse>('/api/auth/register', data),
  refresh: (refreshToken: string) => api.post<AuthResponse>('/api/auth/refresh', { refreshToken }),
  changePassword: (currentPassword: string, newPassword: string) =>
    api.post('/api/auth/change-password', { currentPassword, newPassword }),
}
