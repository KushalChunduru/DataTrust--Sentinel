interface Props {
  status: string
  variant?: 'dot' | 'pill'
}

const statusColors: Record<string, string> = {
  Pass: 'bg-success',
  Fail: 'bg-error',
  Error: 'bg-error',
  Warning: 'bg-warning',
  Active: 'bg-error',
  Resolved: 'bg-success',
  Suppressed: 'bg-medium-grey',
  Open: 'bg-error',
  Investigating: 'bg-warning',
  Connected: 'bg-success',
  Disconnected: 'bg-medium-grey',
  'No Drift': 'bg-success',
  'Drift Detected': 'bg-error',
}

const pillColors: Record<string, string> = {
  Pass: 'bg-green-100 text-green-800',
  Fail: 'bg-red-100 text-red-800',
  Error: 'bg-red-100 text-red-800',
  Warning: 'bg-yellow-100 text-yellow-800',
  Active: 'bg-red-100 text-red-800',
  Resolved: 'bg-green-100 text-green-800',
  Suppressed: 'bg-gray-100 text-gray-800',
  Open: 'bg-red-100 text-red-800',
  Investigating: 'bg-yellow-100 text-yellow-800',
  Connected: 'bg-green-100 text-green-800',
  Disconnected: 'bg-gray-100 text-gray-800',
  Critical: 'bg-red-100 text-red-800',
  High: 'bg-orange-100 text-orange-800',
  Medium: 'bg-yellow-100 text-yellow-800',
  Low: 'bg-blue-100 text-blue-800',
  'No Drift': 'bg-green-100 text-green-800',
  'Drift Detected': 'bg-red-100 text-red-800',
}

export default function StatusBadge({ status, variant = 'dot' }: Props) {
  if (variant === 'pill') {
    return (
      <span className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded ${pillColors[status] || 'bg-gray-100 text-gray-800'}`}>
        {status}
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-sm">
      <span className={`w-2 h-2 rounded-full ${statusColors[status] || 'bg-medium-grey'}`} />
      {status}
    </span>
  )
}
