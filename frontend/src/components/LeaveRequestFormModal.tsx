import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { leaveApi } from '../api/leaveApi'
import { vacationApi, type VacationBalance } from '../api/vacationApi'
import { publicHolidayApi, type PublicHoliday } from '../api/publicHolidayApi'
import Modal from './Modal'
import { CalendarDays, ChevronLeft, ChevronRight, AlertCircle, CheckCircle2 } from 'lucide-react'
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  subMonths,
  isSameMonth,
  isSameDay,
  isWeekend,
  isBefore,
  isAfter,
  eachDayOfInterval,
  startOfDay,
} from 'date-fns'
import { fr } from 'date-fns/locale'

const schema = yup.object({
  startDate: yup.string().required('La date de début est requise'),
  endDate: yup
    .string()
    .required('La date de fin est requise')
    .test('after-start', 'La date de fin doit être après la date de début', function (endDate) {
      const { startDate } = this.parent
      if (!startDate || !endDate) return true
      return endDate >= startDate
    }),
  employeeNote: yup.string().optional(),
})

type FormData = yup.InferType<typeof schema>

interface LeaveRequestFormModalProps {
  isOpen: boolean
  onClose: () => void
  employeeId: number
  onCreated: () => void
}

// Calculate working days (excluding weekends and public holidays)
function calculateWorkingDays(start: Date, end: Date, holidays: string[]): number {
  const days = eachDayOfInterval({ start, end })
  return days.filter((day) => {
    if (isWeekend(day)) return false
    const dateStr = format(day, 'yyyy-MM-dd')
    if (holidays.includes(dateStr)) return false
    return true
  }).length
}

export default function LeaveRequestFormModal({
  isOpen,
  onClose,
  employeeId,
  onCreated,
}: LeaveRequestFormModalProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [selectionStart, setSelectionStart] = useState<Date | null>(null)
  const [selectionEnd, setSelectionEnd] = useState<Date | null>(null)
  const [hoverDate, setHoverDate] = useState<Date | null>(null)
  const [balance, setBalance] = useState<VacationBalance | null>(null)
  const [holidays, setHolidays] = useState<PublicHoliday[]>([])
  const [loadingBalance, setLoadingBalance] = useState(true)

  const {
    register,
    handleSubmit,
    reset,
    setError,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: yupResolver(schema) })



  // Fetch balance and holidays
  useEffect(() => {
    if (!isOpen) return
    const fetchData = async () => {
      setLoadingBalance(true)
      try {
        const [balanceRes, holidaysRes] = await Promise.all([
          vacationApi.getBalance(employeeId),
          publicHolidayApi.getByYear(new Date().getFullYear()),
        ])
        setBalance(balanceRes.data)
        setHolidays(holidaysRes.data)
      } catch {
        // silent
      } finally {
        setLoadingBalance(false)
      }
    }
    fetchData()
  }, [employeeId, isOpen])

  // Holiday dates as strings for quick lookup
  const holidayDates = useMemo(() => holidays.map((h) => h.date), [holidays])

  // Calculate requested days
  const requestedDays = useMemo(() => {
    if (!selectionStart || !selectionEnd) return 0
    return calculateWorkingDays(selectionStart, selectionEnd, holidayDates)
  }, [selectionStart, selectionEnd, holidayDates])

  // Check if request exceeds balance
  const exceedsBalance = balance ? requestedDays > balance.remainingDays : false

  const handleClose = () => {
    reset()
    setSelectionStart(null)
    setSelectionEnd(null)
    setCurrentMonth(new Date())
    onClose()
  }

  const onSubmit = async (data: FormData) => {
    if (exceedsBalance) {
      setError('root', { message: 'Vous n\'avez pas assez de jours de congé disponibles' })
      return
    }
    try {
      await leaveApi.create(employeeId, data)
      reset()
      setSelectionStart(null)
      setSelectionEnd(null)
      onCreated()
    } catch (e: any) {
      setError('root', {
        message: e.response?.data?.message ?? 'Échec de la soumission de la demande',
      })
    }
  }

  // Calendar navigation
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1))
  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1))

  // Handle date click
  const handleDateClick = (date: Date) => {
    const today = startOfDay(new Date())
    if (isBefore(date, today)) return // Can't select past dates
    if (isWeekend(date)) return // Can't select weekends

    if (!selectionStart || (selectionStart && selectionEnd)) {
      // Start new selection
      setSelectionStart(date)
      setSelectionEnd(null)
      setValue('startDate', format(date, 'yyyy-MM-dd'))
      setValue('endDate', '')
    } else {
      // Complete selection
      if (isBefore(date, selectionStart)) {
        setSelectionEnd(selectionStart)
        setSelectionStart(date)
        setValue('startDate', format(date, 'yyyy-MM-dd'))
        setValue('endDate', format(selectionStart, 'yyyy-MM-dd'))
      } else {
        setSelectionEnd(date)
        setValue('endDate', format(date, 'yyyy-MM-dd'))
      }
    }
  }

  // Render calendar
  const renderCalendar = () => {
    const monthStart = startOfMonth(currentMonth)
    const monthEnd = endOfMonth(currentMonth)
    const calStart = startOfWeek(monthStart, { weekStartsOn: 1 })
    const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 })
    const today = startOfDay(new Date())

    const days: React.ReactElement[] = []
    let day = calStart

    while (day <= calEnd) {
      const currentDay = day
      const isCurrentMonth = isSameMonth(day, currentMonth)
      const isToday = isSameDay(day, today)
      const isPast = isBefore(day, today)
      const isWeekendDay = isWeekend(day)
      const isHoliday = holidayDates.includes(format(day, 'yyyy-MM-dd'))
      const isDisabled = isPast || isWeekendDay

      // Selection logic
      const isStart = selectionStart && isSameDay(day, selectionStart)
      const isEnd = selectionEnd && isSameDay(day, selectionEnd)
      const isInRange =
        selectionStart &&
        selectionEnd &&
        isAfter(day, selectionStart) &&
        isBefore(day, selectionEnd)

      // Hover preview for range
      const isInHoverRange =
        selectionStart &&
        !selectionEnd &&
        hoverDate &&
        ((isAfter(day, selectionStart) && isBefore(day, hoverDate)) ||
          (isBefore(day, selectionStart) && isAfter(day, hoverDate)) ||
          isSameDay(day, hoverDate))

      let className = 'w-9 h-9 text-sm rounded-lg flex items-center justify-center transition-all '

      if (!isCurrentMonth) {
        className += 'text-gray-300 '
      } else if (isDisabled) {
        className += 'text-gray-300 cursor-not-allowed '
        if (isWeekendDay) className += 'bg-gray-50 '
      } else if (isStart || isEnd) {
        className += 'bg-orange-500 text-white font-semibold cursor-pointer '
      } else if (isInRange) {
        className += 'bg-orange-100 text-orange-700 cursor-pointer '
      } else if (isInHoverRange && !isWeekendDay) {
        className += 'bg-orange-50 text-orange-600 cursor-pointer '
      } else if (isHoliday) {
        className += 'bg-blue-50 text-blue-500 cursor-pointer '
      } else if (isToday) {
        className += 'border-2 border-orange-400 text-orange-600 font-medium cursor-pointer hover:bg-orange-50 '
      } else {
        className += 'text-gray-700 cursor-pointer hover:bg-gray-100 '
      }

      days.push(
        <button
          key={day.toISOString()}
          type="button"
          disabled={isDisabled || !isCurrentMonth}
          onClick={() => !isDisabled && isCurrentMonth && handleDateClick(currentDay)}
          onMouseEnter={() => !isDisabled && isCurrentMonth && setHoverDate(currentDay)}
          onMouseLeave={() => setHoverDate(null)}
          className={className}
          title={isHoliday ? holidays.find((h) => h.date === format(day, 'yyyy-MM-dd'))?.name : undefined}
        >
          {format(day, 'd')}
        </button>
      )
      day = addDays(day, 1)
    }

    return days
  }

  const weekDays = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Demande de congé"
      description=""
      size="lg"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Balance info */}
        {!loadingBalance && balance && (
          <div className={`flex items-center gap-3 p-3 rounded-lg border ${
            exceedsBalance 
              ? 'bg-red-50 border-red-200' 
              : 'bg-green-50 border-green-200'
          }`}>
            {exceedsBalance ? (
              <AlertCircle size={20} className="text-red-500 shrink-0" />
            ) : (
              <CheckCircle2 size={20} className="text-green-500 shrink-0" />
            )}
            <div className="flex-1 min-w-0">
              <p className={`text-sm font-medium ${exceedsBalance ? 'text-red-700' : 'text-green-700'}`}>
                Solde de congés: <span className="font-bold">{balance.remainingDays}</span> jours disponibles
              </p>
              <p className="text-xs text-gray-500">
                {balance.usedDays} utilisés sur {balance.annualDays} jours annuels
              </p>
            </div>
          </div>
        )}

        {/* Interactive Calendar */}
        <div className="bg-gray-50 rounded-xl p-4">
          {/* Calendar header */}
          <div className="flex items-center justify-between mb-4">
            <button
              type="button"
              onClick={prevMonth}
              className="p-2 hover:bg-gray-200 rounded-lg transition-colors cursor-pointer"
            >
              <ChevronLeft size={18} />
            </button>
            <h3 className="text-sm font-semibold text-gray-800 capitalize">
              {format(currentMonth, 'MMMM yyyy', { locale: fr })}
            </h3>
            <button
              type="button"
              onClick={nextMonth}
              className="p-2 hover:bg-gray-200 rounded-lg transition-colors cursor-pointer"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          {/* Week day headers */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {weekDays.map((d, i) => (
              <div
                key={d}
                className={`text-center text-xs font-medium py-1 ${
                  i >= 5 ? 'text-gray-400' : 'text-gray-500'
                }`}
              >
                {d}
              </div>
            ))}
          </div>

          {/* Calendar days */}
          <div className="grid grid-cols-7 gap-1">{renderCalendar()}</div>

          {/* Legend */}
          <div className="flex flex-wrap gap-4 mt-4 pt-3 border-t border-gray-200 text-xs text-gray-500">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-orange-500"></span> Sélectionné
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-orange-100"></span> Période
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-blue-50 border border-blue-200"></span> Jour férié
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-gray-100"></span> Week-end
            </span>
          </div>
        </div>

        {/* Selected dates summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <span className="flex items-center gap-1.5">
                <CalendarDays size={14} className="text-orange-500" />
                Date de début
              </span>
            </label>
            <input
              type="text"
              readOnly
              value={selectionStart ? format(selectionStart, 'dd/MM/yyyy') : ''}
              placeholder="Cliquez sur le calendrier"
              className="w-full p-2 border border-gray-200 rounded-lg text-sm bg-white cursor-pointer"
              onClick={() => {}}
            />
            <input type="hidden" {...register('startDate')} />
            {errors.startDate && (
              <p className="text-red-500 text-xs mt-1">{errors.startDate.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <span className="flex items-center gap-1.5">
                <CalendarDays size={14} className="text-orange-500" />
                Date de fin
              </span>
            </label>
            <input
              type="text"
              readOnly
              value={selectionEnd ? format(selectionEnd, 'dd/MM/yyyy') : ''}
              placeholder="Cliquez sur le calendrier"
              className="w-full p-2 border border-gray-200 rounded-lg text-sm bg-white cursor-pointer"
            />
            <input type="hidden" {...register('endDate')} />
            {errors.endDate && (
              <p className="text-red-500 text-xs mt-1">{errors.endDate.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Jours demandés
            </label>
            <div className={`p-2 border rounded-lg text-sm font-semibold text-center ${
              exceedsBalance 
                ? 'bg-red-50 border-red-200 text-red-600' 
                : requestedDays > 0 
                  ? 'bg-orange-50 border-orange-200 text-orange-600'
                  : 'bg-gray-50 border-gray-200 text-gray-400'
            }`}>
              {requestedDays > 0 ? `${requestedDays} jour${requestedDays > 1 ? 's' : ''}` : '-'}
            </div>
          </div>
        </div>

        {/* Note */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Note <span className="text-gray-400 font-normal">(optionnel)</span>
          </label>
          <textarea
            {...register('employeeNote')}
            rows={2}
            placeholder="Fournissez un contexte pour votre responsable..."
            className="w-full p-2 border border-gray-200 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-orange-400"
          />
        </div>

        {errors.root && (
          <p className="text-red-500 text-sm bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {errors.root.message}
          </p>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
          <button
            type="button"
            onClick={handleClose}
            className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors cursor-pointer"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={isSubmitting || requestedDays === 0 || exceedsBalance}
            className="px-6 py-2 text-sm font-medium bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            {isSubmitting ? 'Envoi...' : `Soumettre (${requestedDays} jour${requestedDays > 1 ? 's' : ''})`}
          </button>
        </div>
      </form>
    </Modal>
  )
}
