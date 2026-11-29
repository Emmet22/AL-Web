interface SettlementStatusProps {
  status?: string
  eligible: boolean
  loading?: boolean
}

export default function SettlementStatus({
  status,
  eligible,
  loading = false,
}: SettlementStatusProps) {
  let label = 'Not eligible for settlement'
  let styles = 'bg-gray-100 text-gray-700'

  if (loading) {
    label = 'Checking application status...'
    styles = 'bg-gray-100 text-gray-700'
  } else if (status === 'settled') {
    label = 'Settled on blockchain'
    styles = 'bg-green-100 text-green-800'
  } else if (status === 'processing') {
    label = 'Settlement processing'
    styles = 'bg-blue-100 text-blue-800'
  } else if (status === 'failed') {
    label = 'Settlement failed'
    styles = 'bg-red-100 text-red-800'
  } else if (eligible) {
    label = 'Ready for settlement'
    styles = 'bg-emerald-100 text-emerald-800'
  }

  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-sm font-medium text-gray-600">
        Blockchain settlement
      </span>

      <span
        className={`rounded-full px-3 py-1 text-xs font-semibold ${styles}`}
      >
        {label}
      </span>
    </div>
  )
}