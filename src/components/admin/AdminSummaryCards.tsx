interface AdminSummaryCardsProps {
  total: number
  active: number
  disabled: number
}

export default function AdminSummaryCards({
  total,
  active,
  disabled,
}: AdminSummaryCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <div className="rounded-lg border border-al-border bg-white p-5">
        <p className="text-sm text-al-muted">Total Accounts</p>
        <p className="mt-2 text-2xl font-bold text-gray-900">{total}</p>
      </div>

      <div className="rounded-lg border border-al-border bg-white p-5">
        <p className="text-sm text-al-muted">Active Accounts</p>
        <p className="mt-2 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
          {active}
        </p>
      </div>

      <div className="rounded-lg border border-al-border bg-white p-5">
        <p className="text-sm text-al-muted">Deactivated Accounts</p>
        <p className="mt-2 text-2xl font-bold text-red-600 dark:text-red-400">
          {disabled}
        </p>
      </div>
    </div>
  )
}