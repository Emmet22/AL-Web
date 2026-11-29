import { auth } from './firebase'

const CORE_API_URL = import.meta.env.VITE_CORE_API_URL

export interface Settlement {
  status?: string
  tokenId?: string
  loanNoteTxHash?: string
  auditTxHash?: string
  auditHash?: string
  blockchainTimestamp?: string
  network?: string
  chainId?: number
  loanNoteContractAddress?: string
  auditRegistryContractAddress?: string
  recipientAddress?: string
  lastError?: string
}

export interface SettlementResponse {
  id: string
  settlementStatus?: string
  loanTokenId?: string
  loanNoteTxHash?: string
  auditTxHash?: string
  auditHash?: string
  blockchainTimestamp?: string
  network?: string
  chainId?: number
  loanNoteContractAddress?: string
  auditRegistryContractAddress?: string
  settlement?: Settlement
  message?: string
}

export interface AuditVerification {
  recordedOnChain: boolean
  verified: boolean
  onChainHash: string | null
  blockchainTimestamp: string | null
  network: string
}

export interface ApplicationAudit {
  id: string
  bundle: Record<string, unknown>
  auditHash: string
  localHash: string
  verification: AuditVerification
  settlement: Settlement
}

export class CoreApiError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'CoreApiError'
    this.status = status
  }
}

async function coreRequest<T>(
  endpoint: string,
  method: 'GET' | 'POST' = 'GET'
): Promise<T> {
  if (!CORE_API_URL) {
    throw new Error('Core API URL is not configured.')
  }

  const currentUser = auth.currentUser

  if (!currentUser) {
    throw new Error('You must be signed in to continue.')
  }

  const token = await currentUser.getIdToken()

  const response = await fetch(`${CORE_API_URL}${endpoint}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new CoreApiError(
      data.error || `Core API request failed (${response.status})`,
      response.status
    )
  }

  return data as T
}

/**
 * Initiates blockchain settlement for an approved application.
 *
 * Core API handles:
 * - LoanNote NFT minting
 * - Audit hash registration
 * - Firestore settlement updates
 */
export function settleApplication(
  applicationId: string
): Promise<SettlementResponse> {
  return coreRequest<SettlementResponse>(
    `/applications/${encodeURIComponent(applicationId)}/settle`,
    'POST'
  )
}

/**
 * Retrieves the audit bundle and verifies its hash against
 * the blockchain AuditRegistry contract.
 */
export function getApplicationAudit(
  applicationId: string
): Promise<ApplicationAudit> {
  return coreRequest<ApplicationAudit>(
    `/applications/${encodeURIComponent(applicationId)}/audit`
  )
}