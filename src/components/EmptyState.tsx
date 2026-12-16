import { Inbox } from 'lucide-react'

interface Props {
  title: string
  description: string
  action?: { label: string; onClick: () => void }
}

export default function EmptyState({ title, description, action }: Props) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 bg-light-grey rounded-full flex items-center justify-center mb-4">
        <Inbox size={28} className="text-medium-grey" />
      </div>
      <h3 className="text-lg font-medium text-charcoal mb-1">{title}</h3>
      <p className="text-sm text-medium-grey max-w-sm mb-4">{description}</p>
      {action && (
        <button
          onClick={action.onClick}
          className="px-4 py-2 bg-fujitsu-red text-white text-sm font-medium rounded-input hover:bg-fujitsu-red-hover"
        >
          {action.label}
        </button>
      )}
    </div>
  )
}
