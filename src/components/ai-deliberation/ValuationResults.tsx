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

function formatPercentage(value: unknown): string {
  return typeof value === 'number' && Number.isFinite(value)
    ? `${(value * 100).toFixed(2)}%`
    : 'N/A'
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-gray-50 p-3">
      <p className="text-xs text-al-muted">{label}</p>
      <p className="mt-1 font-semibold text-gray-900">{value}</p>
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
    ['Price Difference', formatPercentage(data.percentage_difference)],
    ['Verified LTV', formatPercentage(data.verified_ltv)],
    ['Conservative LTV', formatPercentage(data.conservative_ltv)],
  ]

  return (
    <section className="rounded-xl border border-al-border bg-white p-5 shadow-sm">

      <h2 className="text-lg font-semibold text-gray-900">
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