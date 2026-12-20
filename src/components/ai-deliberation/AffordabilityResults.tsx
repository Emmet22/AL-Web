interface AffordabilityResultsProps {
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

export default function AffordabilityResults({
  data,
}: AffordabilityResultsProps) {
  const metrics = [
    ['Monthly Repayment', formatCurrency(data.monthly_repayment)],
    ['Stressed Monthly Repayment', formatCurrency(data.stressed_monthly_repayment)],
    ['Debt-to-Income Ratio', formatPercentage(data.dti_ratio)],
    ['Stressed DTI Ratio', formatPercentage(data.stressed_dti_ratio)],
    ['Loan-to-Value Ratio', formatPercentage(data.ltv_ratio)],
    ['Loan-to-Income Ratio', typeof data.lti_ratio === 'number' && Number.isFinite(data.lti_ratio) ? `${data.lti_ratio.toFixed(2)}x` : 'N/A'],
    ['Net Disposable Surplus', formatCurrency(data.net_disposable_surplus)],
    ['Stressed Disposable Surplus', formatCurrency(data.stressed_net_disposable_surplus)],
    [
      'Regulatory Limits',
      data.within_regulatory_limits === true
        ? 'Within limits'
        : data.within_regulatory_limits === false
          ? 'Outside limits'
          : 'N/A',
    ],
  ]

  const flags = Array.isArray(data.regulatory_flags)
    ? data.regulatory_flags
    : []

  const warnings = Array.isArray(data.warnings)
    ? data.warnings
    : []

  return (
    <section className="rounded-xl border border-al-border bg-white p-5 shadow-sm">

      <h2 className="text-lg font-semibold text-gray-900">
        Affordability Assessment
      </h2>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {metrics.map(([label, value]) => (
          <Metric key={label} label={label} value={value} />
        ))}
      </div>

      {flags.length > 0 && (
        <div className="mt-5">
          <h3 className="font-semibold text-gray-900">
            Regulatory Flags
          </h3>

          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-gray-700">
            {flags.map((flag, index) => (
              <li key={index}>{String(flag)}</li>
            ))}
          </ul>
        </div>
      )}

      {warnings.length > 0 && (
        <div className="mt-5">
          <h3 className="font-semibold text-gray-900">
            Warnings
          </h3>

          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-gray-700">
            {warnings.map((warning, index) => (
              <li key={index}>{String(warning)}</li>
            ))}
          </ul>
        </div>
      )}

    </section>
  )
}