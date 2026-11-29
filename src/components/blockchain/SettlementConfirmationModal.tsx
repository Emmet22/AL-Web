interface SettlementConfirmationModalProps {
  isOpen: boolean
  loading: boolean
  onConfirm: () => void
  onCancel: () => void
}

export default function SettlementConfirmationModal({
  isOpen,
  loading,
  onConfirm,
  onCancel,
}: SettlementConfirmationModalProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
        <h2 className="text-lg font-semibold text-gray-900">
          Confirm blockchain settlement
        </h2>

        <p className="mt-3 text-sm leading-6 text-gray-600">
          You are about to settle this approved loan application on
          the Ethereum Sepolia test network.
        </p>

        <div className="mt-5 space-y-3 rounded-lg bg-gray-50 p-4">
          <div>
            <p className="text-sm font-semibold text-gray-800">
              LoanNote NFT
            </p>

            <p className="mt-1 text-sm text-gray-600">
              A LoanNote token will be minted for the approved loan.
            </p>
          </div>

          <div>
            <p className="text-sm font-semibold text-gray-800">
              Audit registration
            </p>

            <p className="mt-1 text-sm text-gray-600">
              The application's audit hash will be recorded in the
              blockchain AuditRegistry.
            </p>
          </div>
        </div>

        <p className="mt-4 text-xs text-gray-500">
          This operation is performed by the Core API. Do not close
          the page while settlement is processing.
        </p>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? 'Processing settlement...' : 'Confirm settlement'}
          </button>
        </div>
      </div>
    </div>
  )
}