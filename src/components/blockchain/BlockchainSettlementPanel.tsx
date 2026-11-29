import { useCallback, useEffect, useState } from 'react'

import { getApplicationById } from '../../services/applicationService'

import {
  CoreApiError,
  getApplicationAudit,
  settleApplication,
} from '../../services/blockchainService'

import type {
  ApplicationAudit,
  Settlement,
  SettlementResponse,
} from '../../services/blockchainService'

import type { Application } from '../../types/application'

import SettlementStatus from './SettlementStatus'
import SettlementDetails from './SettlementDetails'
import AuditVerification from './AuditVerification'
import SettlementConfirmationModal from './SettlementConfirmationModal'

interface BlockchainSettlementPanelProps {
  applicationId: string
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message

  return 'An unexpected error occurred.'
}

function getSettlementFromResponse(
  response: SettlementResponse
): Settlement {
  if (response.settlement) {
    return response.settlement
  }

  return {
    status: response.settlementStatus,
    tokenId: response.loanTokenId,
    loanNoteTxHash: response.loanNoteTxHash,
    auditTxHash: response.auditTxHash,
    auditHash: response.auditHash,
    blockchainTimestamp: response.blockchainTimestamp,
    network: response.network,
    chainId: response.chainId,
    loanNoteContractAddress: response.loanNoteContractAddress,
    auditRegistryContractAddress: response.auditRegistryContractAddress,
  }
}

export default function BlockchainSettlementPanel({
  applicationId,
}: BlockchainSettlementPanelProps) {
  const [application, setApplication] = useState<Application | null>(null)
  const [applicationLoading, setApplicationLoading] = useState(true)

  const [audit, setAudit] = useState<ApplicationAudit | null>(null)
  const [auditLoading, setAuditLoading] = useState(false)
  const [auditError, setAuditError] = useState<string | null>(null)

  const [settlement, setSettlement] = useState<Settlement | null>(null)
  const [settlementLoading, setSettlementLoading] = useState(false)
  const [settlementError, setSettlementError] = useState<string | null>(null)

  const [confirmationOpen, setConfirmationOpen] = useState(false)

  const loadApplication = useCallback(async () => {
    try {
      setApplicationLoading(true)

      const result = await getApplicationById(applicationId)

      setApplication(result ?? null)
    } catch (error) {
      setApplication(null)
      setSettlementError(getErrorMessage(error))
    } finally {
      setApplicationLoading(false)
    }
  }, [applicationId])

  const loadAudit = useCallback(async () => {
    try {
      setAuditLoading(true)
      setAuditError(null)

      const result = await getApplicationAudit(applicationId)

      setAudit(result)
      setSettlement(result.settlement || null)
    } catch (error) {
      setAudit(null)

      if (error instanceof CoreApiError && error.status === 404) {
        setAuditError(
          'No audit bundle is available yet. It will be generated during settlement.'
        )
      } else {
        setAuditError(getErrorMessage(error))
      }
    } finally {
      setAuditLoading(false)
    }
  }, [applicationId])

  useEffect(() => {
    loadApplication()
    loadAudit()
  }, [loadApplication, loadAudit])

  const eligible =
    application?.status === 'Underwriter Approved'

  const settlementStatus = settlement?.status
  const isSettled = settlementStatus === 'settled'

  async function handleSettlement() {
    try {
      setSettlementLoading(true)
      setSettlementError(null)
      setConfirmationOpen(false)

      const response = await settleApplication(applicationId)

      const updatedSettlement = getSettlementFromResponse(response)

      setSettlement(updatedSettlement)

      await loadAudit()
      await loadApplication()
    } catch (error) {
      setSettlementError(getErrorMessage(error))
    } finally {
      setSettlementLoading(false)
    }
  }

  return (
    <section className="space-y-5 rounded-xl border border-gray-200 bg-gray-50 p-5">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">
          Blockchain settlement & audit
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Settle an approved loan on the blockchain and verify its
          associated audit record.
        </p>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-4">
        <SettlementStatus
          status={settlementStatus}
          eligible={Boolean(eligible)}
          loading={applicationLoading}
        />

        <div className="mt-4 border-t border-gray-100 pt-4">
          {applicationLoading ? (
            <p className="text-sm text-gray-500">
              Checking application...
            </p>
          ) : !application ? (
            <p className="text-sm text-red-600">
              Unable to retrieve this application.
            </p>
          ) : isSettled ? (
            <p className="text-sm text-green-700">
              This application has already been settled.
            </p>
          ) : !eligible ? (
            <p className="text-sm text-gray-500">
              Only applications with the status Underwriter Approved
              can be settled.
            </p>
          ) : (
            <div>
              <p className="mb-3 text-sm text-gray-600">
                This application is eligible for blockchain settlement.
              </p>

              <button
                type="button"
                onClick={() => setConfirmationOpen(true)}
                disabled={
                  settlementLoading || settlementStatus === 'processing'
                }
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {settlementLoading
                  ? 'Processing...'
                  : 'Settle application on blockchain'}
              </button>
            </div>
          )}
        </div>
      </div>

      {settlementError && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-medium text-red-800">
            Settlement error
          </p>

          <p className="mt-1 text-sm text-red-700">
            {settlementError}
          </p>
        </div>
      )}

      {settlement && (
        <SettlementDetails settlement={settlement} />
      )}

      <AuditVerification
        audit={audit}
        loading={auditLoading}
        error={auditError}
        onRefresh={loadAudit}
      />

      <SettlementConfirmationModal
        isOpen={confirmationOpen}
        loading={settlementLoading}
        onConfirm={handleSettlement}
        onCancel={() => setConfirmationOpen(false)}
      />
    </section>
  )
}