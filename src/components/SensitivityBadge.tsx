import { getSensitivityColor } from '../data/mockData'

export default function SensitivityBadge({ label }: { label: string }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded border ${getSensitivityColor(label)}`}>
      {label}
    </span>
  )
}
