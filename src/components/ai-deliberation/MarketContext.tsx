interface MarketContextProps {
  data: Record<string, unknown>
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-gray-50 p-3">
      <p className="text-xs text-al-muted">{label}</p>
      <p className="mt-1 font-semibold text-gray-900">{value}</p>
    </div>
  )
}

export default function MarketContext({ data }: MarketContextProps) {
  const metrics = [
    [
      'ECB Main Refinancing Rate',
      data.ecb_main_refinancing_rate_pct,
    ],
    [
      'Typical Variable Mortgage Rate',
      data.typical_variable_mortgage_rate_pct,
    ],
    [
      'Typical Fixed Mortgage Rate',
      data.typical_fixed_mortgage_rate_pct,
    ],
  ]

  const riskFlags = Array.isArray(data.risk_flags)
    ? data.risk_flags
    : []

  const sources = Array.isArray(data.sources)
    ? data.sources
    : []

  return (
    <section className="rounded-xl border border-al-border bg-white p-5 shadow-sm">

      <h2 className="text-lg font-semibold text-gray-900">
        Market Context
      </h2>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

        {metrics.map(([label, value]) => (
          <Metric
            key={String(label)}
            label={String(label)}
            value={
              typeof value === 'number'
                ? `${value}%`
                : 'N/A'
            }
          />
        ))}

        <Metric
          label="House Price Trend"
          value={String(data.house_price_trend ?? 'N/A')}
        />

        <Metric
          label="Data As Of"
          value={String(data.as_of ?? 'N/A')}
        />

      </div>

      {riskFlags.length > 0 && (
        <div className="mt-5">
          <h3 className="font-semibold text-gray-900">
            Market Risk Flags
          </h3>

          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-gray-700">
            {riskFlags.map((flag, index) => (
              <li key={index}>{String(flag)}</li>
            ))}
          </ul>
        </div>
      )}

      {sources.length > 0 && (
        <div className="mt-5">
          <h3 className="font-semibold text-gray-900">
            Sources
          </h3>

          <ul className="mt-2 space-y-2 text-sm">
            {sources.map((source, index) => (
              <li key={index}>
                <a
                  href={String(source)}
                  target="_blank"
                  rel="noreferrer"
                  className="break-all text-al-navy hover:underline"
                >
                  {String(source)}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

    </section>
  )
}