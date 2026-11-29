import type { Settlement } from '../../services/blockchainService'

interface SettlementDetailsProps {
  settlement: Settlement | null
}

function shorten(value?: string | null): string {
  if (!value) return 'Not available'

  if (value.length <= 18) return value

  return `${value.slice(0, 10)}...${value.slice(-6)}`
}

function TransactionLink({
  label,
  hash,
}: {
  label: string
  hash?: string
}) {
  if (!hash) {
    return (
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-sm text-gray-400">Not available</p>
      </div>
    )
  }

  return (
    <div>
      <p className="text-sm text-gray-500">{label}</p>

      <a
        href={`https://sepolia.etherscan.io/tx/${hash}`}
        target="_blank"
        rel="noopener noreferrer"
        className="break-all text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline"
      >
        {shorten(hash)} ↗
      </a>
    </div>
  )
}

export default function SettlementDetails({
  settlement,
}: SettlementDetailsProps) {
  if (!settlement) return null

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-5">
      <h3 className="mb-4 text-base font-semibold text-gray-900">
        Settlement details
      </h3>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <p className="text-sm text-gray-500">LoanNote Token ID</p>
          <p className="mt-1 text-sm font-medium text-gray-900">
            {settlement.tokenId || 'Not available'}
          </p>
        </div>

        <div>
          <p className="text-sm text-gray-500">Network</p>
          <p className="mt-1 text-sm font-medium text-gray-900">
            {settlement.network || 'Not available'}
          </p>
        </div>

        <div>
          <p className="text-sm text-gray-500">Chain ID</p>
          <p className="mt-1 text-sm font-medium text-gray-900">
            {settlement.chainId ?? 'Not available'}
          </p>
        </div>

        <div>
          <p className="text-sm text-gray-500">Blockchain timestamp</p>
          <p className="mt-1 text-sm font-medium text-gray-900">
            {settlement.blockchainTimestamp
              ? new Date(settlement.blockchainTimestamp).toLocaleString()
              : 'Not available'}
          </p>
        </div>

        <TransactionLink
          label="LoanNote transaction"
          hash={settlement.loanNoteTxHash}
        />

        <TransactionLink
          label="Audit registration transaction"
          hash={settlement.auditTxHash}
        />
      </div>

      {settlement.auditHash && (
        <div className="mt-5 border-t border-gray-100 pt-4">
          <p className="text-sm text-gray-500">Audit hash</p>
          <p className="mt-1 break-all font-mono text-xs text-gray-700">
            {settlement.auditHash}
          </p>
        </div>
      )}

      {settlement.lastError && (
        <div className="mt-4 rounded-lg bg-red-50 p-3">
          <p className="text-sm font-medium text-red-800">
            Settlement error
          </p>
          <p className="mt-1 text-sm text-red-700">
            {settlement.lastError}
          </p>
        </div>
      )}
    </div>
  )
}