interface Props {
  status: string
}

const statusConfig: Record<string, { label: string; className: string }> = {
  PENDING: { label: 'Pending', className: 'bg-yellow-100 text-yellow-800' },
  APPROVED: { label: 'Approved', className: 'bg-green-100 text-green-800' },
  REJECTED: { label: 'Rejected', className: 'bg-red-100 text-red-800' },
  CANCELLED: { label: 'Cancelled', className: 'bg-gray-100 text-gray-600' },
  ACTIVE: { label: 'Active', className: 'bg-green-100 text-green-800' },
  INACTIVE: { label: 'Inactive', className: 'bg-gray-100 text-gray-600' },
  ON_LEAVE: { label: 'On Leave', className: 'bg-blue-100 text-blue-800' },
  INFO: { label: 'Info', className: 'bg-blue-100 text-blue-800' },
  WARNING: { label: 'Warning', className: 'bg-yellow-100 text-yellow-800' },
  ALERT: { label: 'Alert', className: 'bg-red-100 text-red-800' },
}

export default function StatusBadge({ status }: Props) {
  const config = statusConfig[status] ?? { label: status, className: 'bg-gray-100 text-gray-600' }
  return (
    <span className={`inline-flex items-center px-2.5! py-0.5! rounded-full text-xs font-medium ${config.className}`}>
      {config.label}
    </span>
  )
}
