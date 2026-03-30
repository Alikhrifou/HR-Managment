import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { employeeApi, type EmployeeRequest, type EmployeeResponse } from '../api/employeeApi'
import { departmentApi, type DepartmentResponse } from '../api/departmentApi'
import Modal from './Modal'
import { Eye, EyeOff, Copy, CheckCheck } from 'lucide-react'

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
  initialPassword: yup.string()
    .min(8, 'Password must be at least 8 characters')
    .required('Initial password is required'),
  confirmPassword: yup.string()
    .oneOf([yup.ref('initialPassword')], 'Passwords do not match')
    .required('Please confirm the password'),
})

type FormData = yup.InferType<typeof schema>

interface EmployeeFormModalProps {
  isOpen: boolean
  onClose: () => void
  onCreated: () => void
}

const cls = 'w-full border border-gray-200 rounded-lg p-3! text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white my-2'

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      {children}
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  )
}

export default function EmployeeFormModal({ isOpen, onClose, onCreated }: EmployeeFormModalProps) {
  const [departments, setDepartments] = useState<DepartmentResponse[]>([])
  const [directors, setDirectors] = useState<EmployeeResponse[]>([])
  const [showPassword, setShowPassword] = useState(false)
  const [copied, setCopied] = useState(false)
  const [createdPassword, setCreatedPassword] = useState<string | null>(null)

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
    setCreatedPassword(null)
    setCopied(false)
    onClose()
  }

  const onSubmit = async (data: FormData) => {
    try {
      const { confirmPassword, ...rest } = data as any
      await employeeApi.create(rest as EmployeeRequest)
      setCreatedPassword(data.initialPassword!)
      reset()
    } catch (e: any) {
      setError('root', { message: e.response?.data?.message ?? 'Failed to create employee' })
    }
  }

  const handleCopy = () => {
    if (!createdPassword) return
    navigator.clipboard.writeText(createdPassword)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="New Employee"
      description=""
      size="lg"
    >
      {createdPassword ? (
        <div className="p-6 flex flex-col items-center gap-4 text-center">
          <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center">
            <CheckCheck size={28} className="text-green-600" />
          </div>
          <div>
            <p className="font-semibold text-gray-900 text-lg">Employee Created!</p>
            <p className="text-sm text-gray-500 mt-1">Share this password with the employee. They will be asked to change it on first login.</p>
          </div>
          <div className="w-full bg-orange-50 border border-orange-200 rounded-xl p-4 flex items-center justify-between gap-3">
            <div className="text-left">
              <p className="text-xs text-gray-400 mb-1">Initial Password</p>
              <p className="font-mono font-semibold text-gray-900 text-base tracking-wide">{createdPassword}</p>
            </div>
            <button onClick={handleCopy} className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-500 text-white rounded-lg text-xs font-medium hover:bg-orange-600 transition-colors cursor-pointer">
              <Copy size={13} />
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
          <button
            onClick={() => { setCreatedPassword(null); onCreated() }}
            className="mt-2 px-6 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-700 transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      ) : (
      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-5">
        <Field label="First Name" error={errors.firstName?.message} >
          <input {...register('firstName')} className={cls} placeholder="John" />
        </Field>
        <Field label="Last Name" error={errors.lastName?.message}>
          <input {...register('lastName')} className={cls} placeholder="Doe" />
        </Field>
        <Field label="Email" error={errors.email?.message}>
          <input {...register('email')} type="email" className={cls} placeholder="john@company.com" />
        </Field>
        <Field label="Phone">
          <input {...register('phone')} className={cls} placeholder="+1 555 0000" />
        </Field>
        <Field label="Role" error={errors.role?.message}>
          <select {...register('role')} className={cls}>
            <option value="EMPLOYEE">Employee</option>
            <option value="DIRECTOR">Director</option>
            <option value="DRH">DRH</option>
          </select>
        </Field>
        <Field label="Department">
          <select {...register('departmentId', { valueAsNumber: true })} className={cls}>
            <option value="">— Select —</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </Field>
        <Field label="Reports To (Director)">
          <select {...register('directorId', { valueAsNumber: true })} className={cls}>
            <option value="">— None —</option>
            {directors.map((d) => (
              <option key={d.id} value={d.id}>{d.firstName} {d.lastName}</option>
            ))}
          </select>
        </Field>
        <Field label="Contract Type">
          <select {...register('contractType')} className={cls}>
            <option value="">— Select —</option>
            <option value="CDI">CDI</option>
            <option value="CDD">CDD</option>
            <option value="INTERN">Intern</option>
            <option value="FREELANCE">Freelance</option>
          </select>
        </Field>
        <Field label="Start Date">
          <input {...register('startDate')} type="date" className={cls} />
        </Field>
        <Field label="National ID">
          <input {...register('nationalIdNumber')} className={cls} />
        </Field>
        <Field label="Nationality">
          <input {...register('nationality')} className={cls} />
        </Field>
        <Field label="Annual Vacation Days">
          <input
            {...register('annualVacationDays', { valueAsNumber: true })}
            type="number"
            min={0}
            className={cls}
          />
        </Field>

        {/* Password section */}
        <div className="sm:col-span-2 border-t border-gray-100 pt-4 mt-1">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Initial Account Password</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Password" error={errors.initialPassword?.message}>
              <div className="relative">
                <input
                  {...register('initialPassword')}
                  type={showPassword ? 'text' : 'password'}
                  className={cls + ' pr-10'}
                  placeholder="Min. 8 characters"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </Field>
            <Field label="Confirm Password" error={(errors as any).confirmPassword?.message}>
              <input
                {...register('confirmPassword')}
                type={showPassword ? 'text' : 'password'}
                className={cls}
                placeholder="Repeat password"
              />
            </Field>
          </div>
        </div>

        {errors.root && (
          <p className="text-red-500 text-sm sm:col-span-2">{errors.root.message}</p>
        )}

        <div className="sm:col-span-2 flex justify-end gap-3 pt-3 border-t border-gray-100 mt-1">
          <button
            type="button"
            onClick={handleClose}
            className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2 text-sm font-medium bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-50 transition-colors cursor-pointer"
          >
            {isSubmitting ? 'Creating...' : 'Create Employee'}
          </button>
        </div>
      </form>
      )}
    </Modal>
  )
}
