import { useState } from 'react'

import { getRawApplicationById } from '../../services/applicationService'
import { generateLoanAuditReport } from '../../services/auditReportService'

interface AuditReportButtonProps {
  applicationId: string
}

export default function AuditReportButton({
  applicationId,
}: AuditReportButtonProps) {
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleGenerateReport() {
    try {
      setGenerating(true)
      setError(null)

      const application = await getRawApplicationById(applicationId)

      if (!application) {
        throw new Error('Application could not be found.')
      }

      generateLoanAuditReport(application)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to generate the audit report.'
      )
    } finally {
      setGenerating(false)
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleGenerateReport}
        disabled={generating}
        className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {generating ? 'Generating report...' : 'Download Audit Report'}
      </button>

      {error && (
        <p className="mt-2 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}