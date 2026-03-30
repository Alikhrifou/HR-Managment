import { Calendar, dateFnsLocalizer } from 'react-big-calendar'
import { format, parse, startOfWeek, getDay } from 'date-fns'
import { enUS } from 'date-fns/locale/en-US'
import 'react-big-calendar/lib/css/react-big-calendar.css'
import { useEffect, useRef, useState } from 'react'
import type { CalendarEvent } from '../api/leaveApi'

const locales = { 'en-US': enUS }
const localizer = dateFnsLocalizer({ format, parse, startOfWeek, getDay, locales })

const statusColors: Record<string, string> = {
  PENDING: '#f59e0b',
  APPROVED: '#10b981',
  REJECTED: '#ef4444',
  CANCELLED: '#9ca3af',
}

interface Props {
  events: CalendarEvent[]
}

export default function LeaveCalendar({ events }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState(420)

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const w = entry.contentRect.width
      // taller on wide screens, shorter on mobile
      setHeight(w < 480 ? 320 : w < 768 ? 380 : 480)
    })
    if (containerRef.current) observer.observe(containerRef.current)
    return () => observer.disconnect()
  }, [])

  const calEvents = events.map((e) => ({
    id: e.id,
    title: `${e.title} (${e.status})`,
    start: new Date(e.start),
    end: new Date(e.end),
    status: e.status,
  }))

  return (
    <div ref={containerRef} className="bg-white rounded-xl shadow p-4" style={{ height }}>
      <Calendar
        localizer={localizer}
        events={calEvents}
        startAccessor="start"
        endAccessor="end"
        eventPropGetter={(event) => ({
          style: { backgroundColor: statusColors[event.status] ?? '#6366f1', borderRadius: '4px' },
        })}
      />
    </div>
  )
}
