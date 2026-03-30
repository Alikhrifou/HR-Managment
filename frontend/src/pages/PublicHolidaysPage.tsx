import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { publicHolidayApi, type PublicHoliday } from '../api/publicHolidayApi'
import Modal from '../components/Modal'
import { Umbrella, Trash2 } from 'lucide-react'

const schema = yup.object({
  name: yup.string().required('Name is required'),
  date: yup.string().required('Date is required'),
})

type FormData = yup.InferType<typeof schema>

export default function PublicHolidaysPage() {
  const [holidays, setHolidays] = useState<PublicHoliday[]>([])
  const [year, setYear] = useState(new Date().getFullYear())
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: yupResolver(schema) })

  useEffect(() => {
    fetchData()
  }, [year])

  const fetchData = async () => {
    setLoading(true)
    try {
      const res = await publicHolidayApi.getByYear(year)
      setHolidays(res.data)
    } finally {
      setLoading(false)
    }
  }

  const onSubmit = async (data: FormData) => {
    try {
      await publicHolidayApi.create(data)
      reset()
      setShowForm(false)
      fetchData()
    } catch (e: any) {
      setError('root', { message: e.response?.data?.message || 'Failed to create holiday' })
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this public holiday?')) return
    await publicHolidayApi.delete(id)
    fetchData()
  }

  const handleClose = () => { reset(); setShowForm(false) }

  const cls = 'w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400'

  return (
    <div className="space-y-4">
      {/* Page header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Jours fériés</h1>
          <p className="text-sm text-gray-400 mt-0.5">Gérer les jours fériés de l'entreprise par année</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-500">Année :</label>
            <input
              type="number"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm w-24 focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors cursor-pointer"
          >
            <Umbrella size={16} />
            Ajouter un jour férié
          </button>
        </div>
      </div>

      {/* Add Holiday Modal */}
      <Modal
        isOpen={showForm}
        onClose={handleClose}
        title="Nouveau jour férié"
        description="Ajouter un jour férié au calendrier pour l'année sélectionnée."
        size="sm"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nom</label>
            <input {...register('name')} className={cls} placeholder="ex. Jour de l'An" />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
            <input {...register('date')} type="date" className={cls} />
            {errors.date && <p className="text-red-500 text-xs mt-1">{errors.date.message}</p>}
          </div>
          {errors.root && <p className="text-red-500 text-sm">{errors.root.message}</p>}
          <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2 text-sm font-medium bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-50 transition-colors cursor-pointer"
            >
              {isSubmitting ? 'Création...' : 'Créer un jour férié'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Holidays table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <p className="font-semibold text-gray-900">Jours fériés pour {year}</p>
          <p className="text-xs text-gray-400">{holidays.length} jour(s) férié(s)</p>
        </div>
        {loading ? (
          <p className="px-6 py-8 text-center text-gray-400">Chargement...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  {['Nom', 'Date', 'Année', ''].map((h) => (
                    <th key={h} className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {holidays.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-gray-400">Aucun jour férié pour {year}</td>
                  </tr>
                ) : (
                  holidays.map((h) => (
                    <tr key={h.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 font-medium text-gray-900">{h.name}</td>
                      <td className="px-6 py-4 text-gray-600">{h.date}</td>
                      <td className="px-6 py-4 text-gray-600">{h.year}</td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => handleDelete(h.id)}
                          className="text-red-400 hover:text-red-600 transition-colors cursor-pointer"
                          aria-label="Supprimer le jour férié"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
