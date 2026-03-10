import type { ReactNode } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAppSelector } from './store/hooks'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import EmployeesPage from './pages/EmployeesPage'
import DepartmentsPage from './pages/DepartmentsPage'
import ForcePasswordChangePage from './pages/ForcePasswordChangePage'
import EmployeeOnboardingPage from './pages/EmployeeOnboardingPage'
import MyLeaveRequestsPage from './pages/MyLeaveRequestsPage'
import LeaveRequestsReviewPage from './pages/LeaveRequestsReviewPage'
import EmployeeProfilePage from './pages/EmployeeProfilePage'
import SendNotificationPage from './pages/SendNotificationPage'
import NotificationsInboxPage from './pages/NotificationsInboxPage'
import PublicHolidaysPage from './pages/PublicHolidaysPage'
import AuditLogsPage from './pages/AuditLogsPage'
import ReportsPage from './pages/ReportsPage'
import Layout from './components/Layout'

function PrivateRoute({ children }: { children: ReactNode }) {
  const { token, forcePasswordChange } = useAppSelector((state) => state.auth)
  if (!token) return <Navigate to="/login" replace />
  if (forcePasswordChange) return <Navigate to="/change-password" replace />
  return <>{children}</>
}

function RoleGuard({ children, roles }: { children: ReactNode; roles: string[] }) {
  const role = useAppSelector((state) => state.auth.role)
  if (!role || !roles.includes(role)) return <Navigate to="/dashboard" replace />
  return <>{children}</>
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/change-password" element={<ForcePasswordChangePage />} />
        <Route
          path="/"
          element={
            <PrivateRoute>
              <Layout />
            </PrivateRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="employees" element={<EmployeesPage />} />
          <Route path="employees/:id/profile" element={<EmployeeProfilePage />} />
          <Route path="departments" element={<DepartmentsPage />} />

          {/* DRH-only routes */}
          <Route path="employee-onboarding" element={
            <RoleGuard roles={['DRH']}><EmployeeOnboardingPage /></RoleGuard>
          } />
          <Route path="public-holidays" element={
            <RoleGuard roles={['DRH']}><PublicHolidaysPage /></RoleGuard>
          } />
          <Route path="notifications/send" element={
            <RoleGuard roles={['DRH']}><SendNotificationPage /></RoleGuard>
          } />
          <Route path="audit-logs" element={
            <RoleGuard roles={['DRH']}><AuditLogsPage /></RoleGuard>
          } />
          <Route path="reports" element={
            <RoleGuard roles={['DRH']}><ReportsPage /></RoleGuard>
          } />

          {/* Director + DRH routes */}
          <Route path="leave-requests/review" element={
            <RoleGuard roles={['DRH', 'DIRECTOR']}><LeaveRequestsReviewPage /></RoleGuard>
          } />

          {/* All authenticated user routes */}
          <Route path="leave-requests/my" element={<MyLeaveRequestsPage />} />
          <Route path="notifications/inbox" element={<NotificationsInboxPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
