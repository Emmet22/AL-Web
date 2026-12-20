import type { Timestamp } from 'firebase/firestore'

export type Role = 'borrower' | 'broker' | 'underwriter' | 'admin'

export type ApplicationStatus =
  | 'Draft'
  | 'Applied'
  | 'AI Deliberated'
  | 'Underwriter Approved'
  | 'Conditionally Approved'
  | 'Declined'
  | 'Funded'
  | 'Closed'

export interface PaymentInfo {
  status?: 'pending' | 'paid' | string
  amount?: number // in cents (e.g. 4900 = €49.00)
  currency?: string
  payment_intent_id?: string
  paid_at?: unknown
}

// Structure used by the AL-Web frontend (camelCase)
export interface Application {
  id: string
  referenceNumber?: string

  applicant: string
  location: string
  property: string
  status: ApplicationStatus

  propertyType: string
  propertySize: number
  berRating: string

  grossIncome: number
  existingDebt: number
  deposit: number

  requestedMortgage: number
  loanTerm: number
  askingPrice: number
  propertyValue: number
  mlValuation?: number
  monthlyDebtRepayments: number

  payment?: PaymentInfo
}

// Canonical snake_case structure stored in Firestore by al-core-ledger
export interface FirestoreApplication {
  id: string
  borrower_id: string
  broker_id?: string
  applicant_name?: string
  reference_number?: string
  status: ApplicationStatus
  first_time_buyer?: boolean

  // Property details
  county?: string
  area?: string
  property_address: string
  property_type: string
  bedrooms?: number
  bathrooms?: number
  property_size: number
  ber_rating: string
  asking_price: number
  property_value: number
  area_grouped?: string

  // Financial details
  loan_amount: number
  deposit: number
  gross_income: number
  existing_debt: number
  monthly_debt_repayments: number
  loan_term: number

  // Assessment results
  valuation?: number
  ai_result?: Record<string, unknown>

  // Underwriter decision
  decision?:
    | string
    | {
        outcome?: string
        conditions?: string | null
      }
  decision_by?: string
  decision_at?: Timestamp

  // Blockchain settlement information
  settlement?: Record<string, unknown>

  // Stripe payment information
  payment?: PaymentInfo

  // Metadata
  created_at: Timestamp
  ai_deliberated_at?: Timestamp
  sample_data?: boolean
}