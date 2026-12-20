import {
  doc,
  getDoc,
  type DocumentData,
} from 'firebase/firestore'

import { db } from './firebase'

import type {
  Application,
  FirestoreApplication,
} from '../types/application'

// Safely convert a raw Firestore document (snake_case)
// into the canonical FirestoreApplication shape.
function normalizeFirestoreApplication(
  id: string,
  data: DocumentData
): FirestoreApplication {
  const askingPrice = Number(data.asking_price ?? data.askingPrice ?? 0)
  const propertyValue = Number(data.property_value ?? data.propertyValue ?? 0)

  return {
    id,
    borrower_id: data.borrower_id ?? data.borrowerId ?? '',
    broker_id: data.broker_id ?? data.brokerId,
    applicant_name: data.applicant_name ?? data.applicantName,
    reference_number: data.reference_number ?? data.referenceNumber,
    status: data.status,
    first_time_buyer: data.first_time_buyer ?? data.firstTimeBuyer,

    county: data.county,
    area: data.area,
    property_address: data.property_address ?? data.propertyAddress ?? '',
    property_type: data.property_type ?? data.propertyType ?? '',
    bedrooms: data.bedrooms,
    bathrooms: data.bathrooms,
    property_size: Number(data.property_size ?? data.propertySize ?? 0),
    ber_rating: data.ber_rating ?? data.berRating ?? '',
    asking_price: askingPrice,
    property_value: propertyValue > 0 ? propertyValue : askingPrice,
    area_grouped: data.area_grouped ?? data.areaGrouped,

    loan_amount: Number(data.loan_amount ?? data.loanAmount ?? 0),
    deposit: Number(data.deposit ?? 0),
    gross_income: Number(data.gross_income ?? data.grossIncome ?? 0),
    existing_debt: Number(data.existing_debt ?? data.existingDebt ?? 0),
    monthly_debt_repayments: Number(
      data.monthly_debt_repayments ?? data.monthlyDebtRepayments ?? 0
    ),
    loan_term: Number(data.loan_term ?? data.loanTerm ?? 0),

    valuation: data.valuation,
    ai_result: data.ai_result ?? data.aiResult,

    decision: data.decision,
    decision_by: data.decision_by ?? data.decisionBy,
    decision_at: data.decision_at ?? data.decisionAt,

    settlement: data.settlement,

    payment: data.payment
      ? {
          status: data.payment.status,
          amount:
            typeof data.payment.amount === 'number'
              ? data.payment.amount
              : undefined,
          currency: data.payment.currency,
          payment_intent_id:
            data.payment.payment_intent_id ?? data.payment.paymentIntentId,
          paid_at: data.payment.paid_at ?? data.payment.paidAt,
        }
      : undefined,

    created_at: data.created_at ?? data.createdAt,
    ai_deliberated_at: data.ai_deliberated_at ?? data.aiDeliberatedAt,
    sample_data: data.sample_data ?? data.sampleData,
  }
}

// Convert a Firestore document into the structure
// used by the AL-Web interface.
export function mapApplication(
  id: string,
  data: DocumentData
): Application {
  const application = normalizeFirestoreApplication(id, data)

  return {
    id: application.id,
    referenceNumber: application.reference_number,
    applicant: application.applicant_name ?? 'Unknown Applicant',
    location: [application.area, application.county].filter(Boolean).join(', '),
    property: application.property_address,
    status: application.status,
    propertyType: application.property_type,
    propertySize: application.property_size,
    berRating: application.ber_rating,
    requestedMortgage: application.loan_amount,
    grossIncome: application.gross_income,
    existingDebt: application.existing_debt,
    deposit: application.deposit,
    loanTerm: application.loan_term,
    askingPrice: application.asking_price,
    monthlyDebtRepayments: application.monthly_debt_repayments,
    propertyValue: application.property_value,
    mlValuation: application.valuation,
    payment: application.payment,
  }
}

// Retrieve one application using its Firestore document ID.
export async function getApplicationById(
  id: string
): Promise<Application | undefined> {
  const applicationRef = doc(db, 'applications', id)
  const snapshot = await getDoc(applicationRef)

  if (!snapshot.exists()) {
    return undefined
  }

  return mapApplication(snapshot.id, snapshot.data())
}

// Retrieve the normalized snake_case Firestore application data for AI assessments.
export async function getRawApplicationById(
  id: string
): Promise<FirestoreApplication | undefined> {
  const applicationRef = doc(db, 'applications', id)
  const snapshot = await getDoc(applicationRef)

  if (!snapshot.exists()) {
    return undefined
  }

  return normalizeFirestoreApplication(snapshot.id, snapshot.data())
}