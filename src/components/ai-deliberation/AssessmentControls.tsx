interface AssessmentControlsProps {
  serviceReady: boolean
  assessing: boolean
  error: string | null
  onRunAssessment: () => void
  canRun?: boolean
  statusMessage?: string
}

export default function AssessmentControls({
  serviceReady,
  assessing,
  error,
  onRunAssessment,
  canRun = true,
  statusMessage,
}: AssessmentControlsProps) {
  return (
    <section className="rounded-xl border border-al-border bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Committee Assessment
          </h2>

          <p className="mt-1 text-sm text-al-muted">
            {statusMessage ||
              'Run the AI committee to analyse affordability, property valuation and lending risk.'}
          </p>
        </div>

        <span
          className={`w-fit rounded-full px-3 py-1 text-xs font-medium ${
            serviceReady
              ? 'bg-green-100 text-green-800'
              : 'bg-amber-100 text-amber-800'
          }`}
        >
          {serviceReady ? 'AI Service Ready' : 'AI Service Connecting'}
        </span>
      </div>

      {error && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <button
        onClick={onRunAssessment}
        disabled={assessing || !canRun}
        className="mt-5 rounded-lg bg-al-navy px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {assessing
          ? 'Committee Assessing Application...'
          : !canRun
            ? 'Assessment Already Completed'
            : error
              ? 'Retry Assessment'
              : 'Run AI Assessment'}
      </button>

      {assessing && (
        <p className="mt-3 text-sm text-al-muted">
          The committee is analysing the application. This may take 70–90 seconds.
          Please do not refresh the page.
        </p>
      )}
    </section>
  )
}