import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppSelector } from '../store/hooks'
import { dashboardApi, type DrhDashboard, type DirectorDashboard, type EmployeeDashboard } from '../api/dashboardApi'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import VacationBalanceCard from '../components/VacationBalanceCard'
import { Users, CalendarDays, Clock, TrendingUp, CheckCircle, BarChart3 } from 'lucide-react'

export default function DashboardPage() {
  const { role, employeeId, firstName, lastName } = useAppSelector((s) => s.auth)
  const fullName = `${firstName ?? ''} ${lastName ?? ''}`.trim()

  if (role === 'DRH') return <DrhDashboardView userName={fullName} />
  if (role === 'DIRECTOR' && employeeId) return <DirectorDashboardView directorId={employeeId} userName={fullName} />
  if (employeeId) return <EmployeeDashboardView employeeId={employeeId} userName={fullName} />
  return <div className="text-center py-10 text-gray-400">Loading...</div>
}

function DrhDashboardView({ userName }: { userName: string }) {
  const [data, setData] = useState<DrhDashboard | null>(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    dashboardApi.getDrhDashboard().then((r) => setData(r.data)).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="text-center py-10 text-gray-400">Loading dashboard...</div>
  if (!data) return null

  const chartData = Object.entries(data.employeesByDepartment).map(([name, count]) => ({ name, count }))

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className='p-3!'>
        <h1 className="text-2xl font-bold text-gray-900">Bienvenu, {userName}!</h1>
        <p className="text-sm text-gray-400 mt-0.5">Here's what's happening in your organization today.</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 m-2! p-2!">
        <StatCard label="Total Employees" value={data.totalEmployees} sub={`${data.totalEmployees} active`} Icon={Users} />
        <StatCard label="Pending Leaves" value={data.pendingLeaveRequests} sub="Awaiting approval" Icon={CalendarDays} />
        <StatCard label="New Hires (Month)" value={data.newHiresThisMonth} sub="This month" Icon={Clock} />
        <StatCard label="Approved Leaves" value={data.approvedLeavesThisMonth} sub="This month" Icon={TrendingUp} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent leave requests */}
        {data.lowBalanceEmployees.length > 0 ? (
          <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm p-6">
            <div className="mb-4 p-4!">
              <p className="font-semibold text-gray-900">Low Balance Employees</p>
              <p className="text-xs text-gray-400">Less than 2 vacation days remaining</p>
            </div>
            <div className="space-y-3 p-4!">
              {data.lowBalanceEmployees.map((e) => (
                <div key={e.employeeId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-orange-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                      {e.fullName.split(' ').map((n: string) => n[0]).join('').slice(0,2).toUpperCase()}
                    </div>
                    <span className="text-sm font-medium text-gray-800">{e.fullName}</span>
                  </div>
                  <span className="text-sm font-semibold text-red-500">{e.remainingDays} days left</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm p-6">
            <div className="mb-4">
              <p className="font-semibold text-gray-900">Employees by Department</p>
              <p className="text-xs text-gray-400">Distribution across departments</p>
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={chartData}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#f97316" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Quick Actions */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <div className="mb-4 p-3!">
            <p className="font-semibold text-gray-900">Quick Actions</p>
          
          </div>
          <div className="space-y-3 p-3! gap-3!">
            <button onClick={() => navigate('/employees')}
              className="w-full flex items-center gap-3 p-2! bg-orange-500 rounded-lg text-white hover:bg-orange-600 transition-colors cursor-pointer">
              <Users size={18} />
              <div className="text-left">
                <p className="text-sm font-semibold">Manage Employees</p>
                <p className="text-xs opacity-80">View all employees</p>
              </div>
            </button>
            <button onClick={() => navigate('/leave-requests/review')}
              className="w-full flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer">
              <CheckCircle size={18} className="text-orange-500" />
              <div className="text-left">
                <p className="text-sm font-semibold text-gray-800">Approve Leaves</p>
                <p className="text-xs text-gray-400">{data.pendingLeaveRequests} pending requests</p>
              </div>
            </button>
            <button onClick={() => navigate('/reports')}
              className="w-full flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer">
              <BarChart3 size={18} className="text-orange-500" />
              <div className="text-left">
                <p className="text-sm font-semibold text-gray-800">View Reports</p>
                <p className="text-xs text-gray-400">Analytics & insights</p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function DirectorDashboardView({ directorId, userName }: { directorId: number; userName: string }) {
  const [data, setData] = useState<DirectorDashboard | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    dashboardApi.getDirectorDashboard(directorId).then((r) => setData(r.data)).finally(() => setLoading(false))
  }, [directorId])

  if (loading) return <div className="text-center py-10 text-gray-400">Loading dashboard...</div>
  if (!data) return null

  return (
    <div className="space-y-6">
      <div className='p-3!'>
        <h1 className="text-2xl font-bold text-gray-900">Bienvenue, {userName}!</h1>
        <p className="text-sm text-gray-400 mt-0.5">Voici un aperçu de votre équipe pour aujourd'hui.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <StatCard label="Taille de l'équipe" value={data.teamSize} sub="Membres totaux" Icon={Users} />
        <StatCard label="Demandes en attente" value={data.pendingRequests} sub="En attente de révision" Icon={CalendarDays} />
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        <div className="mb-4">
          <p className="font-semibold text-gray-900">Membres de l'équipe</p>
          <p className="text-xs text-gray-400">Aperçu du solde des congés</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="pb-3 text-left font-medium text-gray-400 text-xs uppercase tracking-wide">Employé</th>
                <th className="pb-3 text-right font-medium text-gray-400 text-xs uppercase tracking-wide">Jours restants</th>
                <th className="pb-3 text-right font-medium text-gray-400 text-xs uppercase tracking-wide">En attente</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {data.teamMembers.map((m) => (
                <tr key={m.employeeId}>
                  <td className="py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                        {m.fullName.split(' ').map((n: string) => n[0]).join('').slice(0,2).toUpperCase()}
                      </div>
                      <span className="font-medium text-gray-800">{m.fullName}</span>
                    </div>
                  </td>
                  <td className="py-3 text-right font-semibold text-orange-500">{m.remainingDays}</td>
                  <td className="py-3 text-right font-semibold text-gray-500">{m.pendingRequests}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function EmployeeDashboardView({ employeeId, userName }: { employeeId: number; userName: string }) {
  const [data, setData] = useState<EmployeeDashboard | null>(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    dashboardApi.getEmployeeDashboard(employeeId).then((r) => setData(r.data)).finally(() => setLoading(false))
  }, [employeeId])

  if (loading) return <div className="text-center py-10 text-gray-400">Chargement du tableau de bord...</div>
  if (!data) return null

  return (
    <div className="space-y-6 p-3!">
      <div className='p-3!'>
        <h1 className="text-2xl font-bold text-gray-900">Bienvenue, {userName}!</h1>
        <p className="text-sm text-gray-400 mt-0.5">Voici un aperçu de votre journée.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-3!">
        <StatCard label="Demandes en attente" value={data.pendingRequests} sub="En attente de révision" Icon={CalendarDays} />
        <StatCard label="Notifications" value={data.unreadNotifications} sub="Non lues" Icon={Clock} />
      </div>

      <VacationBalanceCard
        employeeName={data.fullName}
        remainingDays={data.remainingDays}
        accruedDays={data.accruedDays}
        usedDays={data.usedDays}
        annualDays={data.accruedDays || 18}
      />

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 mt-3!">
        <div className="mb-4 p-3!">
          <p className="font-semibold text-gray-900">Actions rapides</p>
        </div>
        <div className="space-y-3 p-3! gap-3!">
          <button onClick={() => navigate('/leave-requests/my')}
            className="w-full flex items-center gap-3 p-3 bg-orange-500 rounded-lg text-white hover:bg-orange-600 transition-colors cursor-pointer">
            <CalendarDays size={18} />
            <div className="text-left p-3!">
              <p className="text-sm font-semibold">Demander un congé</p>
              <p className="text-xs opacity-80">Soumettre une nouvelle demande de congé</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  )
}

function StatCard({ label, value, sub, Icon }: { label: string; value: number; sub: string; Icon: React.ElementType }) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 border-l-4 border-l-orange-500 p-3!">
      <div className="flex items-start justify-between">
        <p className="text-sm font-medium text-gray-600">{label}</p>
        <Icon size={20} className="text-orange-400" />
      </div>
      <p className="text-3xl font-bold text-gray-900 mt-3">{value}</p>
      <p className="text-xs text-gray-400 mt-1">{sub}</p>
    </div>
  )
}


