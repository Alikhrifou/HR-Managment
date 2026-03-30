import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppSelector } from '../store/hooks'
import { employeeApi, type EmployeeResponse } from '../api/employeeApi'
import { Search, UserPlus, Phone } from 'lucide-react'
import EmployeeFormModal from '../components/EmployeeFormModal'

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<EmployeeResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)
  const navigate = useNavigate()
  const { role } = useAppSelector((s) => s.auth)

  const loadEmployees = () => {
    employeeApi
      .getAll()
      .then((res) => setEmployees(res.data))
      .catch(() => setError('Failed to load employees'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadEmployees()
  }, [])

  const filtered = employees.filter((e) =>
    `${e.firstName} ${e.lastName} ${e.email} ${e.position ?? ''} ${e.departmentName ?? ''}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  type StatusKey = 'ACTIVE' | 'ON_LEAVE' | 'TERMINATED' | 'RESIGNED'
  const statusBadge = (status: string) => {
    const cfg: Record<StatusKey, { label: string; cls: string }> = {
      ACTIVE: { label: 'active', cls: 'bg-green-50 text-green-600 border border-green-200' },
      ON_LEAVE: { label: 'on-leave', cls: 'bg-orange-50 text-orange-500 border border-orange-200' },
      TERMINATED: { label: 'terminated', cls: 'bg-red-50 text-red-600 border border-red-200' },
      RESIGNED: { label: 'resigned', cls: 'bg-gray-100 text-gray-500 border border-gray-200' },
    }
    const { label, cls } = cfg[status as StatusKey] ?? { label: status, cls: 'bg-gray-100 text-gray-500' }
    return <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${cls}`}>{label}</span>
  }

  const getInitials = (first?: string, last?: string) =>
    `${first?.[0] ?? ''}${last?.[0] ?? ''}`.toUpperCase()

  return (
    <div className="space-y-4">
      {/* Page header */}
      <div className="flex items-start justify-between">
        <div className='p-3!'>
          <h1 className="text-2xl font-bold text-gray-900">Annuaire des employés</h1>
          <p className="text-sm text-gray-400 mt-0.5">Gérer et consulter tous les employés de l'organisation</p>
        </div>
        {role === 'DRH' && (
          <button
            onClick={() => setShowAddModal(true)}
            className="flex p-3! m-2! items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors shrink-0 cursor-pointer"
          >
            <UserPlus size={16} />
            <span className="hidden sm:inline">Ajouter un employé</span>
            <span className="sm:hidden">Ajouter</span>
          </button>
        )}

      <EmployeeFormModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onCreated={() => { setShowAddModal(false); loadEmployees() }}
      />
      </div>

      {loading && <p className="text-gray-400">Chargement des employés...</p>}
      {error && <p className="text-red-500">{error}</p>}

      {!loading && !error && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
          {/* Table header with count + search */}
          <div className="flex items-center justify-between p-6! border-b border-gray-100">
            <p className="font-semibold text-gray-900">Tous les employés ({filtered.length})</p>
            <div className="relative">
              <Search size={14} className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher des employés..."
                className="pl-10! p-3! text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-400 w-full sm:w-56"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-gray-100 p-3!">
                  {['Employé', 'Poste', 'Département', 'Contact', 'Date d\'embauche', 'Statut'].map((h) => (
                    <th key={h} className="p-4! text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 ">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-10 text-gray-400">Aucun employé trouvé</td>
                  </tr>
                ) : (
                  filtered.map((emp) => (
                    <tr
                      key={emp.id}
                      className="hover:bg-gray-50 transition-colors cursor-pointer"
                      onClick={() => navigate(`/employees/${emp.id}/profile`)}
                    >
                      {/* Employee name + email */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3 p-4!">
                          <div className="w-9 h-9 rounded-full bg-orange-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                            {getInitials(emp.firstName, emp.lastName)}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-900">{emp.firstName} {emp.lastName}</p>
                            <p className="text-xs text-gray-400 flex items-center gap-1">
                              <span>✉</span> {emp.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      {/* Position */}
                      <td className="px-6 py-4 text-sm font-medium text-gray-800">{emp.position ?? '—'}</td>
                      {/* Department chip */}
                      <td className="px-6 py-4">
                        {emp.departmentName ? (
                          <span className="px-2.5 py-1 text-xs font-medium bg-gray-100 text-gray-700 rounded-md">
                            {emp.departmentName}
                          </span>
                        ) : <span className="text-gray-400 text-sm">—</span>}
                      </td>
                      {/* Phone */}
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {emp.phone ? (
                          <span className="flex items-center gap-1.5">
                            <Phone size={13} className="text-gray-400" />
                            {emp.phone}
                          </span>
                        ) : '—'}
                      </td>
                      {/* Join date */}
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {emp.hireDate ?? '—'}
                      </td>
                      {/* Status */}
                      <td className="px-6 py-4">{statusBadge((emp.status ?? emp.employmentStatus ?? 'ACTIVE') as StatusKey)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
