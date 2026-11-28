interface RecommendationCardProps {
  title: string
  outcome: string
  description: string
  reasons: string[]
  conditions: string[]
}

export default function RecommendationCard({
  title,
  outcome,
  description,
  reasons,
  conditions,
}: RecommendationCardProps) {
  const isConditional = outcome === 'Conditionally Approve'
  const isDeclined = outcome === 'Decline'

  const styling = isDeclined
    ? 'border-red-200 bg-red-50 text-red-900'
    : isConditional
      ? 'border-amber-200 bg-amber-50 text-amber-900'
      : 'border-green-200 bg-green-50 text-green-900'

  const displayOutcome =
    outcome === 'Approve'
      ? 'Approved'
      : outcome === 'Conditionally Approve'
        ? 'Conditionally Approved'
        : outcome === 'Decline'
          ? 'Declined'
          : outcome

  return (
    <section className={`rounded-xl border p-5 ${styling}`}>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

        <div>
          <p className="text-sm font-medium opacity-80">
            {title}
          </p>

          <h2 className="mt-1 text-2xl font-bold">
            {displayOutcome}
          </h2>

          <p className="mt-2 max-w-2xl text-sm leading-6 opacity-80">
            {description}
          </p>
        </div>

        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-white/60 text-3xl font-bold">
          {isDeclined ? '×' : isConditional ? '!' : '✓'}
        </div>

      </div>

      {reasons.length > 0 && (
        <div className="mt-5 border-t border-current/10 pt-4">
          <h3 className="font-semibold">Assessment Reasons</h3>

          <ul className="mt-2 list-disc space-y-2 pl-5 text-sm">
            {reasons.map((reason, index) => (
              <li key={index}>{reason}</li>
            ))}
          </ul>
        </div>
      )}

      {conditions.length > 0 && (
        <div className="mt-5 border-t border-current/10 pt-4">
          <h3 className="font-semibold">Conditions</h3>

          <ul className="mt-2 list-disc space-y-2 pl-5 text-sm">
            {conditions.map((condition, index) => (
              <li key={index}>{condition}</li>
            ))}
          </ul>
        </div>
      )}

    </section>
  )
}