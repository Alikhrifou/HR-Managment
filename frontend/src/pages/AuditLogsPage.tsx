import { useEffect, useState } from 'react'
import api from '../api/axios'

interface AuditLog {
  id: number
  actorEmail: string
  action: string
  entityType: string
  entityId: number | null
  details: string | null
  createdAt: string
}

interface Page<T> {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
}

export default function AuditLogsPage() {
  const [page, setPage] = useState<Page<AuditLog> | null>(null)
  const [currentPage, setCurrentPage] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData(currentPage)
  }, [currentPage])

  const fetchData = async (p: number) => {
    setLoading(true)
    try {
      const res = await api.get<Page<AuditLog>>(`/api/audit-logs?page=${p}&size=20&sort=createdAt,desc`)
      setPage(res.data)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Journaux d'audit</h1>

      <div className="bg-white rounded-xl shadow overflow-hidden">
        {loading ? (
          <p className="px-4 py-8 text-center text-gray-400">Chargement...</p>
        ) : (
          <>
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-4 py-3 text-left font-medium text-gray-500">Date</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-500">Acteur</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-500">Action</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-500">Entité</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-500">Détails</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {page?.content.length === 0 ? (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-400">Aucun journal d'audit</td></tr>
                ) : (
                  page?.content.map((log) => (
                    <tr key={log.id}>
                      <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 font-medium text-gray-800">{log.actorEmail}</td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-indigo-100 text-indigo-700">
                          {log.action}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-500">
                        {log.entityType}{log.entityId ? ` #${log.entityId}` : ''}
                      </td>
                      <td className="px-4 py-3 text-gray-500 max-w-xs truncate">{log.details ?? '—'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>

            {page && page.totalPages > 1 && (
              <div className="px-4 py-3 border-t flex items-center justify-between">
                <span className="text-sm text-gray-500">
                  Page {page.number + 1} sur {page.totalPages} ({page.totalElements} au total)
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
                    disabled={page.number === 0}
                    className="px-3 py-1 text-sm border rounded hover:bg-gray-50 disabled:opacity-40 cursor-pointer"
                  >
                    Précédent
                  </button>
                  <button
                    onClick={() => setCurrentPage((p) => Math.min(page.totalPages - 1, p + 1))}
                    disabled={page.number >= page.totalPages - 1}
                    className="px-3 py-1 text-sm border rounded hover:bg-gray-50 disabled:opacity-40 cursor-pointer"
                  >
                    Suivant
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
