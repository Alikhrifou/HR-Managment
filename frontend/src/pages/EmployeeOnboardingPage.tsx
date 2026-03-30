import { useEffect, useState } from 'react'
import { employeeApi, type EmployeeResponse } from '../api/employeeApi'
import StatusBadge from '../components/StatusBadge'
import EmployeeFormModal from '../components/EmployeeFormModal'
import { UserPlus } from 'lucide-react'

export default function EmployeeOnboardingPage() {
  const [employees, setEmployees] = useState<EmployeeResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const res = await employeeApi.getAll()
      setEmployees(res.data)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this employee?')) return
    await employeeApi.delete(id)
    loadData()
  }

  if (loading) return <div className="text-center py-10 text-gray-400">Loading...</div>

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Intégration des employés</h1>
          <p className="text-sm text-gray-400 mt-0.5">Gérer les comptes des employés et intégrer les nouveaux membres de l'équipe</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors shrink-0 cursor-pointer"
        >
          <UserPlus size={16} />
          <span className="hidden sm:inline">Ajouter un employé</span>
          <span className="sm:hidden">Ajouter</span>
        </button>
      </div>

      <EmployeeFormModal
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        onCreated={() => { setShowForm(false); loadData() }}
      />

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <p className="font-semibold text-gray-900">Tous les employés ({employees.length})</p>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                {['Nom', 'Email', 'Département', 'Rôle', 'Statut', ''].map((h) => (
                  <th key={h} className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {employees.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-400">Aucun employé pour le moment</td>
                </tr>
              ) : (
                employees.map((e) => {
                  const initials = `${e.firstName?.[0] ?? ''}${e.lastName?.[0] ?? ''}`.toUpperCase()
                  return (
                    <tr key={e.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                            {initials}
                          </div>
                          <span className="font-medium text-gray-900">{e.firstName} {e.lastName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-500">{e.email}</td>
                      <td className="px-6 py-4 text-gray-600">{e.departmentName ?? '—'}</td>
                      <td className="px-6 py-4">
                        {e.role && (
                          <span className="px-2.5 py-1 text-xs font-medium bg-gray-100 text-gray-700 rounded-md">
                            {e.role}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={e.employmentStatus ?? 'ACTIVE'} />
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => handleDelete(e.id)}
                          className="text-xs font-medium text-red-500 hover:text-red-700 transition-colors cursor-pointer"
                        >
                          Supprimer
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
