interface ValuationResultsProps {
  data: Record<string, unknown>
}

const currency = new Intl.NumberFormat('en-IE', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
})

function formatCurrency(value: unknown): string {
  return typeof value === 'number' && Number.isFinite(value)
    ? currency.format(value)
    : 'N/A'
}

// For decimal ratios like 0.9532 -> 95.32%
function formatPercentage(value: unknown): string {
  return typeof value === 'number' && Number.isFinite(value)
    ? `${(value * 100).toFixed(2)}%`
    : 'N/A'
}

// For values already returned as percentages like 19.15 -> 19.15%
function formatPercentValue(value: unknown): string {
  return typeof value === 'number' && Number.isFinite(value)
    ? `${value.toFixed(2)}%`
    : 'N/A'
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-gray-50 p-3 dark:bg-slate-800/60">
      <p className="text-xs text-al-muted">{label}</p>
      <p className="mt-1 font-semibold text-gray-900 dark:text-white">{value}</p>
    </div>
  )
}

export default function ValuationResults({
  data,
}: ValuationResultsProps) {
  const metrics = [
    ['Asking Price', formatCurrency(data.asking_price)],
    ['Predicted Value', formatCurrency(data.predicted_value)],
    ['Verified Collateral Value', formatCurrency(data.verified_collateral_value)],
    ['Price Difference', formatPercentValue(data.percentage_difference)],
    ['Verified LTV', formatPercentage(data.verified_ltv)],
    ['Conservative LTV', formatPercentage(data.conservative_ltv)],
  ]

  return (
    <section className="rounded-xl border border-al-border bg-white p-5 shadow-sm dark:bg-slate-900 dark:border-slate-800">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
        Property Valuation
      </h2>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {metrics.map(([label, value]) => (
          <Metric key={label} label={label} value={value} />
        ))}
      </div>
    </section>
  )
}