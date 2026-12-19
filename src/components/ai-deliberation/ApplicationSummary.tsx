import type { FirestoreApplication } from '../../types/application'

interface ApplicationSummaryProps {
  application: FirestoreApplication
}

export default function ApplicationSummary({
  application,
}: ApplicationSummaryProps) {
  const currency = new Intl.NumberFormat('en-IE', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  })

  return (
    <div className="rounded-xl border border-al-border bg-white p-5 shadow-sm">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-al-muted">
            Application Reference
          </p>

          <p className="mt-1 font-semibold text-gray-900">
            {application.reference_number || application.id}
          </p>
        </div>

        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-al-muted">
            Applicant
          </p>

          <p className="mt-1 font-semibold text-gray-900">
            {application.applicant_name || 'Not provided'}
          </p>
        </div>

        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-al-muted">
            Property
          </p>

          <p className="mt-1 font-semibold text-gray-900">
            {application.property_address}
          </p>
        </div>

        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-al-muted">
            Requested Loan
          </p>

          <p className="mt-1 font-semibold text-gray-900">
            {currency.format(application.loan_amount)}
          </p>
        </div>
      </div>
    </div>
  )
}