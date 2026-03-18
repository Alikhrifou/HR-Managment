import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { employeeApi, type EmployeeRequest, type EmployeeResponse } from '../api/employeeApi'
import { departmentApi, type DepartmentResponse } from '../api/departmentApi'
import Modal from './Modal'
import FormField, { formInputClass } from './FormField'

const schema = yup.object({
  firstName: yup.string().required('First name is required'),
  lastName: yup.string().required('Last name is required'),
  email: yup.string().email('Invalid email').required('Email is required'),
  phone: yup.string().optional(),
  departmentId: yup.number().optional(),
  role: yup.string().oneOf(['DRH', 'DIRECTOR', 'EMPLOYEE']).required(),
  directorId: yup.number().optional(),
  contractType: yup.string().optional(),
  startDate: yup.string().optional(),
  nationalIdNumber: yup.string().optional(),
  nationality: yup.string().optional(),
  annualVacationDays: yup.number().optional(),
})

type FormData = yup.InferType<typeof schema>

interface EmployeeFormModalProps {
  isOpen: boolean
  onClose: () => void
  onCreated: () => void
}

const cls = `${formInputClass} p-3! my-2`

export default function EmployeeFormModal({ isOpen, onClose, onCreated }: EmployeeFormModalProps) {
  const [departments, setDepartments] = useState<DepartmentResponse[]>([])
  const [directors, setDirectors] = useState<EmployeeResponse[]>([])

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: yupResolver(schema),
    defaultValues: { role: 'EMPLOYEE', annualVacationDays: 18 },
  })

  useEffect(() => {
    if (!isOpen) return
    Promise.all([departmentApi.getAll(), employeeApi.getDirectors()]).then(([deptRes, dirRes]) => {
      setDepartments(deptRes.data)
      setDirectors(dirRes.data)
    })
  }, [isOpen])

  const handleClose = () => {
    reset()
    onClose()
  }

  const onSubmit = async (data: FormData) => {
    try {
      await employeeApi.create(data as EmployeeRequest)
      reset()
      onCreated()
    } catch (e: any) {
      setError('root', { message: e.response?.data?.message ?? 'Failed to create employee' })
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="New Employee"
      description=""
      size="lg"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-5">
        <FormField label="First Name" error={errors.firstName?.message} >
          <input {...register('firstName')} className={cls} placeholder="John" />
        </FormField>
        <FormField label="Last Name" error={errors.lastName?.message}>
          <input {...register('lastName')} className={cls} placeholder="Doe" />
        </FormField>
        <FormField label="Email" error={errors.email?.message}>
          <input {...register('email')} type="email" className={cls} placeholder="john@company.com" />
        </FormField>
        <FormField label="Phone">
          <input {...register('phone')} className={cls} placeholder="+1 555 0000" />
        </FormField>
        <FormField label="Role" error={errors.role?.message}>
          <select {...register('role')} className={cls}>
            <option value="EMPLOYEE">Employee</option>
            <option value="DIRECTOR">Director</option>
            <option value="DRH">DRH</option>
          </select>
        </FormField>
        <FormField label="Department">
          <select {...register('departmentId', { valueAsNumber: true })} className={cls}>
            <option value="">— Select —</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </FormField>
        <FormField label="Reports To (Director)">
          <select {...register('directorId', { valueAsNumber: true })} className={cls}>
            <option value="">— None —</option>
            {directors.map((d) => (
              <option key={d.id} value={d.id}>{d.firstName} {d.lastName}</option>
            ))}
          </select>
        </FormField>
        <FormField label="Contract Type">
          <select {...register('contractType')} className={cls}>
            <option value="">— Select —</option>
            <option value="CDI">CDI</option>
            <option value="CDD">CDD</option>
            <option value="INTERN">Intern</option>
            <option value="FREELANCE">Freelance</option>
          </select>
        </FormField>
        <FormField label="Start Date">
          <input {...register('startDate')} type="date" className={cls} />
        </FormField>
        <FormField label="National ID">
          <input {...register('nationalIdNumber')} className={cls} />
        </FormField>
        <FormField label="Nationality">
          <input {...register('nationality')} className={cls} />
        </FormField>
        <FormField label="Annual Vacation Days">
          <input
            {...register('annualVacationDays', { valueAsNumber: true })}
            type="number"
            min={0}
            className={cls}
          />
        </FormField>

        {errors.root && (
          <p className="text-red-500 text-sm sm:col-span-2">{errors.root.message}</p>
        )}

        <div className="sm:col-span-2 flex justify-end gap-3 pt-3 border-t border-gray-100 mt-1">
          <button
            type="button"
            onClick={handleClose}
            className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2 text-sm font-medium bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-50 transition-colors"
          >
            {isSubmitting ? 'Creating...' : 'Create Employee'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
