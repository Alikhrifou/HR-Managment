import { useEffect, useState } from 'react'
import { departmentApi, type Department } from '../api/departmentApi'

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    departmentApi
      .getAll()
      .then((res) => setDepartments(res.data))
      .catch(() => setError('Failed to load departments'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Departments</h2>
      </div>

      {loading && <p className="text-gray-500">Loading departments...</p>}
      {error && <p className="text-red-500">{error}</p>}

      {!loading && !error && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {departments.length === 0 ? (
            <p className="text-gray-500 col-span-3">No departments found</p>
          ) : (
            departments.map((dept) => (
              <div key={dept.id} className="bg-white rounded-xl shadow p-5">
                <h3 className="text-lg font-semibold text-gray-800">{dept.name}</h3>
                {dept.description && (
                  <p className="text-sm text-gray-500 mt-1">{dept.description}</p>
                )}
                <div className="mt-3 flex items-center justify-between text-sm">
                  <span className="text-gray-600">
                    Manager: <span className="font-medium">{dept.managerName ?? '—'}</span>
                  </span>
                  <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full text-xs font-medium">
                    {dept.employeeCount} employees
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
