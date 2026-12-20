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

  const badgeStyle = isDeclined
    ? 'bg-red-100 text-red-800 border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800/60'
    : isConditional
      ? 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60'
      : 'bg-green-100 text-green-800 border-green-200 dark:bg-green-950/60 dark:text-green-300 dark:border-green-800/60'

  const accentBorder = isDeclined
    ? 'border-l-red-500'
    : isConditional
      ? 'border-l-amber-500'
      : 'border-l-green-500'

  const displayOutcome =
    outcome === 'Approve'
      ? 'Approved'
      : outcome === 'Conditionally Approve'
        ? 'Conditionally Approved'
        : outcome === 'Decline'
          ? 'Declined'
          : outcome

  return (
    <section
      className={`rounded-xl border border-al-border border-l-4 ${accentBorder} bg-white p-5 shadow-sm dark:bg-slate-900 dark:border-slate-800`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-al-muted">
            {title}
          </p>

          <h2 className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
            {displayOutcome}
          </h2>

          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-al-muted">
            {description}
          </p>
        </div>

        <span
          className={`w-fit rounded-full border px-3 py-1 text-xs font-semibold ${badgeStyle}`}
        >
          {displayOutcome}
        </span>
      </div>

      {reasons.length > 0 && (
        <div className="mt-5 border-t border-al-border pt-4 dark:border-slate-800">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-slate-100">
            Assessment Reasons
          </h3>

          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-gray-700 dark:text-slate-300">
            {reasons.map((reason, index) => (
              <li key={index}>{reason}</li>
            ))}
          </ul>
        </div>
      )}

      {conditions.length > 0 && (
        <div className="mt-5 border-t border-al-border pt-4 dark:border-slate-800">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-slate-100">
            Conditions
          </h3>

          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-gray-700 dark:text-slate-300">
            {conditions.map((condition, index) => (
              <li key={index}>{condition}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}