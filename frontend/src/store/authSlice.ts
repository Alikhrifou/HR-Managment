import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export type Role = 'DRH' | 'DIRECTOR' | 'EMPLOYEE'

interface AuthState {
  token: string | null
  refreshToken: string | null
  email: string | null
  firstName: string | null
  lastName: string | null
  role: Role | null
  employeeId: number | null
  forcePasswordChange: boolean
}

const initialState: AuthState = {
  token: localStorage.getItem('token'),
  refreshToken: localStorage.getItem('refreshToken'),
  email: localStorage.getItem('email'),
  firstName: localStorage.getItem('firstName'),
  lastName: localStorage.getItem('lastName'),
  role: localStorage.getItem('role') as Role | null,
  employeeId: localStorage.getItem('employeeId') ? Number(localStorage.getItem('employeeId')) : null,
  forcePasswordChange: localStorage.getItem('forcePasswordChange') === 'true',
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(state, action: PayloadAction<Partial<AuthState>>) {
      const p = action.payload
      if (p.token !== undefined) { state.token = p.token; if (p.token) localStorage.setItem('token', p.token) }
      if (p.refreshToken !== undefined) { state.refreshToken = p.refreshToken; if (p.refreshToken) localStorage.setItem('refreshToken', p.refreshToken) }
      if (p.email !== undefined) { state.email = p.email; if (p.email) localStorage.setItem('email', p.email) }
      if (p.firstName !== undefined) { state.firstName = p.firstName; if (p.firstName) localStorage.setItem('firstName', p.firstName) }
      if (p.lastName !== undefined) { state.lastName = p.lastName; if (p.lastName) localStorage.setItem('lastName', p.lastName) }
      if (p.role !== undefined) { state.role = p.role; if (p.role) localStorage.setItem('role', p.role) }
      if (p.employeeId !== undefined) { state.employeeId = p.employeeId; if (p.employeeId != null) localStorage.setItem('employeeId', String(p.employeeId)) }
      if (p.forcePasswordChange !== undefined) { state.forcePasswordChange = p.forcePasswordChange; localStorage.setItem('forcePasswordChange', String(p.forcePasswordChange)) }
    },
    logout(state) {
      state.token = null
      state.refreshToken = null
      state.email = null
      state.firstName = null
      state.lastName = null
      state.role = null
      state.employeeId = null
      state.forcePasswordChange = false
      localStorage.removeItem('token')
      localStorage.removeItem('refreshToken')
      localStorage.removeItem('email')
      localStorage.removeItem('firstName')
      localStorage.removeItem('lastName')
      localStorage.removeItem('role')
      localStorage.removeItem('employeeId')
      localStorage.removeItem('forcePasswordChange')
    },
  },
})

export const { setCredentials, logout } = authSlice.actions
export default authSlice.reducer
