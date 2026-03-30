import { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { logout } from '../store/authSlice'
import NotificationBell from './NotificationBell'
import {
  LayoutDashboard, Users, CalendarDays, Building2,
  UserPlus, Umbrella, Bell, ClipboardList, BarChart3,
  LogOut, User, Menu, X
} from 'lucide-react'

export default function Layout() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { firstName, lastName, email, role, employeeId } = useAppSelector((s) => s.auth)

  const handleLogout = () => {
    dispatch(logout())
    navigate('/login')
  }

  const initials = `${firstName?.[0] ?? ''}${lastName?.[0] ?? ''}`.toUpperCase()

  const navItem = (to: string, label: string, Icon: React.ElementType) => (
    <NavLink
      to={to}
      onClick={() => setSidebarOpen(false)}
      className={({ isActive }) =>
        `flex items-center gap-5 p-4! rounded-md text-sm font-medium transition-colors cursor-pointer ${
          isActive
            ? 'bg-orange-500 text-white'
            : 'text-gray-300 hover:text-white hover:bg-white/10'
        }`
      }
    >
      <Icon size={18} />
      {label}
    </NavLink>
  )

  const roleLabel = role === 'DRH' ? 'Ressources humaines' : role === 'DIRECTOR' ? 'Directeur de département' : 'Employé'

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-60 bg-[#1a1a1a] flex flex-col shrink-0 transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Logo + close button (mobile) */}
        <div className="flex items-center justify-between px-5 py-5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-orange-500 rounded-lg flex items-center justify-center shrink-0">
              <LayoutDashboard size={18} className="text-white" />
            </div>
            <span className="text-white font-bold text-base leading-tight">Plateforme RH</span>
          </div>
          <button
            className="lg:hidden text-gray-400 hover:text-white transition-colors cursor-pointer"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 gap-5 px-3 py-2 space-y-0.5 overflow-y-auto ">
          {navItem('/dashboard', 'Tableau de bord', LayoutDashboard)}

          {(role === 'DRH' || role === 'DIRECTOR') &&
            navItem('/employees', 'Employés', Users)}

          {(role === 'DRH' || role === 'DIRECTOR') &&
            navItem('/leave-requests/review', 'Gestion des congés', CalendarDays)}

          {role === 'DRH' && navItem('/departments', 'Départements', Building2)}
          {role === 'DRH' && navItem('/employee-onboarding', 'Intégration', UserPlus)}
          {role === 'DRH' && navItem('/public-holidays', 'Jours fériés', Umbrella)}
          {role === 'DRH' && navItem('/notifications/send', 'Envoyer une notification', Bell)}
          {role === 'DRH' && navItem('/audit-logs', 'Journaux d\'audit', ClipboardList)}
          {role === 'DRH' && navItem('/reports', 'Rapports', BarChart3)}

          {role !== 'DRH' && navItem('/leave-requests/my', 'Mes congés', CalendarDays)}
          {employeeId && navItem(`/employees/${employeeId}/profile`, 'Mon profil', User)}
          {navItem('/notifications/inbox', 'Notifications', Bell)}
        </nav>
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Top header */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 sm:px-8 shrink-0">
          <div className="flex items-center gap-3">
            {/* Hamburger — mobile only */}
            <button
              className="lg:hidden text-gray-500 hover:text-gray-800 transition-colors cursor-pointer"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>
            <div className='px-3!'>
              <p className="font-semibold text-gray-900 text-sm leading-tight">
                {role === 'DRH' ? 'Gestionnaire RH' : role === 'DIRECTOR' ? 'Directeur de département' : 'Portail Employé'}
              </p>
              <p className="text-xs text-gray-400 hidden sm:block">{roleLabel}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            {employeeId && <NotificationBell employeeId={employeeId} />}
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-gray-800 leading-tight">{firstName} {lastName}</p>
              <p className="text-xs text-gray-400">{email}</p>
            </div>
            <div className="w-9 h-9 bg-orange-500 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0">
              {initials}
            </div>
            <button
              onClick={handleLogout}
              className="flex px-3! items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition-colors cursor-pointer"
            >
              <LogOut size={18} />
             
            </button>
          </div>
        </header>

        <div className="flex-1 p-4 sm:p-6 lg:p-8 overflow-auto">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
