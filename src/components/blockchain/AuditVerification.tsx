import type { ApplicationAudit } from '../../services/blockchainService'

interface AuditVerificationProps {
  audit: ApplicationAudit | null
  loading: boolean
  error: string | null
  onRefresh: () => void
}

export default function AuditVerification({
  audit,
  loading,
  error,
  onRefresh,
}: AuditVerificationProps) {
  const verification = audit?.verification

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-gray-900">
            Audit verification
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            Verify the application audit record against the blockchain.
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? 'Checking...' : 'Refresh verification'}
        </button>
      </div>

      {loading && (
        <p className="text-sm text-gray-500">
          Retrieving audit verification...
        </p>
      )}

      {!loading && error && (
        <div className="rounded-lg bg-yellow-50 p-4">
          <p className="text-sm text-yellow-800">{error}</p>
        </div>
      )}

      {!loading && !error && !audit && (
        <p className="text-sm text-gray-500">
          No audit record is currently available.
        </p>
      )}

      {!loading && audit && verification && (
        <div className="space-y-4">
          <div
            className={`rounded-lg p-4 ${
              verification.verified
                ? 'bg-green-50'
                : 'bg-red-50'
            }`}
          >
            <p
              className={`font-semibold ${
                verification.verified
                  ? 'text-green-800'
                  : 'text-red-800'
              }`}
            >
              {verification.verified
                ? 'Audit successfully verified'
                : 'Audit verification unsuccessful'}
            </p>

            <p
              className={`mt-1 text-sm ${
                verification.verified
                  ? 'text-green-700'
                  : 'text-red-700'
              }`}
            >
              {verification.verified
                ? 'The stored audit hash matches the hash recorded on the blockchain.'
                : 'The audit record could not be fully verified against the blockchain.'}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm text-gray-500">
                Recorded on blockchain
              </p>

              <p className="mt-1 text-sm font-medium text-gray-900">
                {verification.recordedOnChain ? 'Yes' : 'No'}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Network</p>

              <p className="mt-1 text-sm font-medium text-gray-900">
                {verification.network || 'Not available'}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Local audit hash
              </p>

              <p className="mt-1 break-all font-mono text-xs text-gray-700">
                {audit.localHash}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">
                On-chain audit hash
              </p>

              <p className="mt-1 break-all font-mono text-xs text-gray-700">
                {verification.onChainHash || 'Not available'}
              </p>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-4">
            <details>
              <summary className="cursor-pointer text-sm font-medium text-blue-600 hover:text-blue-800">
                View audit bundle
              </summary>

              <pre className="mt-3 max-h-96 overflow-auto rounded-lg bg-gray-50 p-4 text-xs text-gray-700">
                {JSON.stringify(audit.bundle, null, 2)}
              </pre>
            </details>
          </div>
        </div>
      )}
    </div>
  )
}