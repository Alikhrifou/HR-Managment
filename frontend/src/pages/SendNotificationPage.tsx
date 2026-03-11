import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { notificationApi } from '../api/notificationApi'
import { departmentApi } from '../api/departmentApi'
import type { DepartmentResponse } from '../api/departmentApi'

const schema = yup.object({
  title: yup.string().required('Title is required'),
  message: yup.string().required('Message is required'),
  type: yup.string().oneOf(['ANNOUNCEMENT', 'ALERT', 'REMINDER']).required(),
  targetType: yup.string().oneOf(['ALL', 'DEPARTMENT', 'INDIVIDUAL']).required(),
  targetId: yup.number().when('targetType', {
    is: (v: string) => v === 'DEPARTMENT' || v === 'INDIVIDUAL',
    then: (s) => s.required('Please select a target').typeError('Please select a target'),
    otherwise: (s) => s.optional(),
  }),
})

type FormData = yup.InferType<typeof schema>

export default function SendNotificationPage() {
  const [departments, setDepartments] = useState<DepartmentResponse[]>([])
  const [sent, setSent] = useState<string | null>(null)
  const [targetType, setTargetType] = useState<string>('ALL')

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: yupResolver(schema), defaultValues: { type: 'ANNOUNCEMENT', targetType: 'ALL' } })

  const watchTargetType = watch('targetType')

  useEffect(() => {
    departmentApi.getAll().then((r) => setDepartments(r.data))
  }, [])

  useEffect(() => {
    setTargetType(watchTargetType)
  }, [watchTargetType])

  const onSubmit = async (data: FormData) => {
    try {
      await notificationApi.send(data as any)
      setSent('Notification sent successfully!')
      reset()
    } catch (e: any) {
      setError('root', { message: e.response?.data?.message || 'Failed to send notification' })
    }
  }

  const inputCls = 'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-800">Send Notification</h1>

      <div className="bg-white rounded-xl shadow p-6">
        {sent && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm">
            {sent}
          </div>
        )}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
            <input {...register('title')} className={inputCls} placeholder="Notification title" />
            {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
            <textarea {...register('message')} rows={4} className={inputCls + ' resize-none'} placeholder="Notification message..." />
            {errors.message && <p className="text-red-500 text-xs mt-1">{errors.message.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
              <select {...register('type')} className={inputCls}>
                <option value="ANNOUNCEMENT">Announcement</option>
                <option value="REMINDER">Reminder</option>
                <option value="ALERT">Alert (sends email)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Target</label>
              <select {...register('targetType')} className={inputCls}>
                <option value="ALL">All Employees</option>
                <option value="DEPARTMENT">Department</option>
                <option value="INDIVIDUAL">Individual</option>
              </select>
            </div>
          </div>

          {targetType === 'DEPARTMENT' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
              <select {...register('targetId', { valueAsNumber: true })} className={inputCls}>
                <option value="">— Select Department —</option>
                {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
              {errors.targetId && <p className="text-red-500 text-xs mt-1">{errors.targetId.message}</p>}
            </div>
          )}

          {targetType === 'INDIVIDUAL' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Employee ID</label>
              <input {...register('targetId', { valueAsNumber: true })} type="number" className={inputCls} placeholder="Employee ID" />
              {errors.targetId && <p className="text-red-500 text-xs mt-1">{errors.targetId.message}</p>}
            </div>
          )}

          {errors.root && <p className="text-red-500 text-sm">{errors.root.message}</p>}

          <button type="submit" disabled={isSubmitting}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50">
            {isSubmitting ? 'Sending...' : 'Send Notification'}
          </button>
        </form>
      </div>
    </div>
  )
}
