interface AuditTrailsProps {
  affordability?: string
  valuation?: string
  market?: string
}

export default function AuditTrails({
  affordability,
  valuation,
  market,
}: AuditTrailsProps) {
  const trails = [
    ['Affordability Trail', affordability],
    ['Valuation Trail', valuation],
    ['Market Trail', market],
  ].filter(([, value]) => Boolean(value))

  if (trails.length === 0) return null

  return (
    <section className="rounded-xl border border-al-border bg-white p-5 shadow-sm">

      <h2 className="text-lg font-semibold text-gray-900">
        Assessment Audit Trails
      </h2>

      <p className="mt-1 text-sm text-al-muted">
        Detailed assessment information returned by the AI service.
      </p>

      <div className="mt-4 space-y-3">

        {trails.map(([title, value]) => (
          <details
            key={title}
            className="rounded-lg border border-al-border p-3"
          >
            <summary className="cursor-pointer text-sm font-medium text-gray-800">
              {title}
            </summary>

            <pre className="mt-3 overflow-x-auto whitespace-pre-wrap break-words text-xs leading-5 text-gray-600">
              {value}
            </pre>
          </details>
        ))}

      </div>

    </section>
  )
}