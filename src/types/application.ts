import type { Timestamp } from 'firebase/firestore'

export type Role = 'borrower' | 'broker' | 'underwriter'

export type ApplicationStatus =
  | 'Draft'
  | 'Applied'
  | 'AI Deliberated'
  | 'Underwriter Approved'
  | 'Conditionally Approved'
  | 'Declined'
  | 'Funded'
  | 'Closed'

  
// Structure used by the frontend.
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
}

// Structure received from Firestore.
export interface FirestoreApplication {
  id: string
  borrowerId: string
  brokerId?: string
  applicantName?: string
  referenceNumber?: string
  status: ApplicationStatus
  firstTimeBuyer?: boolean

  // Property details
  county?: string
  area?: string
  propertyAddress: string
  propertyType: string
  bedrooms?: number
  bathrooms?: number
  propertySize: number
  berRating: string
  askingPrice: number
  propertyValue: number
  areaGrouped?: string

  // Financial details
  loanAmount: number
  deposit: number
  grossIncome: number
  existingDebt: number
  monthlyDebtRepayments: number
  loanTerm: number

  // Assessment results
  valuation?: number
  aiResult?: Record<string, unknown>

  // Underwriter decision
  decision?: string | {
    outcome?: string
    conditions?: string | null
  }
  decisionBy?: string
  decisionAt?: Timestamp

  // Blockchain settlement information
  settlement?: Record<string, unknown>

  // Metadata
  createdAt: Timestamp
  aiDeliberatedAt?: Timestamp
  sampleData?: boolean
}