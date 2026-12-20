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

function normalizeSettlement(raw: unknown): Settlement {
  const s = (raw ?? {}) as Record<string, unknown>

  return {
    status: (s.status ?? s.settlement_status ?? s.settlementStatus) as string | undefined,
    tokenId: (s.token_id ?? s.tokenId ?? s.loan_token_id ?? s.loanTokenId) as string | undefined,
    loanNoteTxHash: (s.loan_note_tx_hash ?? s.loanNoteTxHash ?? s.tx_hash ?? s.txHash) as string | undefined,
    auditTxHash: (s.audit_tx_hash ?? s.auditTxHash) as string | undefined,
    auditHash: (s.audit_hash ?? s.auditHash) as string | undefined,
    blockchainTimestamp: (s.blockchain_timestamp ?? s.blockchainTimestamp) as string | undefined,
    network: s.network as string | undefined,
    chainId: (s.chain_id ?? s.chainId) as number | undefined,
    loanNoteContractAddress: (s.loan_note_contract_address ?? s.loanNoteContractAddress) as string | undefined,
    auditRegistryContractAddress: (s.audit_registry_contract_address ?? s.auditRegistryContractAddress) as string | undefined,
    recipientAddress: (s.recipient_address ?? s.recipientAddress) as string | undefined,
    lastError: (s.last_error ?? s.lastError) as string | undefined,
  }
}

function normalizeSettlementResponse(raw: Record<string, unknown>): SettlementResponse {
  const settlement = raw.settlement
    ? normalizeSettlement(raw.settlement)
    : normalizeSettlement(raw)

  return {
    id: String(raw.id ?? ''),
    settlementStatus: (raw.settlement_status ?? raw.settlementStatus ?? settlement.status) as string | undefined,
    loanTokenId: (raw.loan_token_id ?? raw.loanTokenId ?? settlement.tokenId) as string | undefined,
    loanNoteTxHash: (raw.loan_note_tx_hash ?? raw.loanNoteTxHash ?? settlement.loanNoteTxHash) as string | undefined,
    auditTxHash: (raw.audit_tx_hash ?? raw.auditTxHash ?? settlement.auditTxHash) as string | undefined,
    auditHash: (raw.audit_hash ?? raw.auditHash ?? settlement.auditHash) as string | undefined,
    blockchainTimestamp: (raw.blockchain_timestamp ?? raw.blockchainTimestamp ?? settlement.blockchainTimestamp) as string | undefined,
    network: (raw.network ?? settlement.network) as string | undefined,
    chainId: (raw.chain_id ?? raw.chainId ?? settlement.chainId) as number | undefined,
    loanNoteContractAddress: (raw.loan_note_contract_address ?? raw.loanNoteContractAddress ?? settlement.loanNoteContractAddress) as string | undefined,
    auditRegistryContractAddress: (raw.audit_registry_contract_address ?? raw.auditRegistryContractAddress ?? settlement.auditRegistryContractAddress) as string | undefined,
    settlement,
    message: raw.message as string | undefined,
  }
}

function normalizeAuditResponse(raw: Record<string, unknown>): ApplicationAudit {
  const v = (raw.verification ?? {}) as Record<string, unknown>

  return {
    id: String(raw.id ?? ''),
    bundle: (raw.bundle ?? {}) as Record<string, unknown>,
    auditHash: String(raw.audit_hash ?? raw.auditHash ?? ''),
    localHash: String(raw.local_hash ?? raw.localHash ?? ''),
    verification: {
      recordedOnChain: Boolean(v.recorded_on_chain ?? v.recordedOnChain),
      verified: Boolean(v.verified),
      onChainHash: (v.on_chain_hash ?? v.onChainHash ?? null) as string | null,
      blockchainTimestamp: (v.blockchain_timestamp ?? v.blockchainTimestamp ?? null) as string | null,
      network: String(v.network ?? ''),
    },
    settlement: normalizeSettlement(raw.settlement),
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
export async function settleApplication(
  applicationId: string
): Promise<SettlementResponse> {
  const raw = await coreRequest<Record<string, unknown>>(
    `/applications/${encodeURIComponent(applicationId)}/settle`,
    'POST'
  )
  return normalizeSettlementResponse(raw)
}

/**
 * Retrieves the audit bundle and verifies its hash against
 * the blockchain AuditRegistry contract.
 */
export async function getApplicationAudit(
  applicationId: string
): Promise<ApplicationAudit> {
  const raw = await coreRequest<Record<string, unknown>>(
    `/applications/${encodeURIComponent(applicationId)}/audit`
  )
  return normalizeAuditResponse(raw)
}