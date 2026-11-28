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

// Convert a Firestore document into the structure
// used by the AL-Web interface.
export function mapApplication(
  id: string,
  data: DocumentData
): Application {

  const application: FirestoreApplication = {
    id,
    ...data,
  } as FirestoreApplication

  return {
    id: application.id,

    referenceNumber: application.referenceNumber,

    applicant: application.applicantName ?? 'Unknown Applicant',

    location: [
      application.area,
      application.county,
    ].filter(Boolean).join(', '),

    property: application.propertyAddress,

    status: application.status,

    propertyType: application.propertyType,

    propertySize: application.propertySize,

    berRating: application.berRating,

    requestedMortgage: application.loanAmount,

    grossIncome: application.grossIncome,

    existingDebt: application.existingDebt,

    deposit: application.deposit,

    loanTerm: application.loanTerm,

    askingPrice: application.askingPrice,

    monthlyDebtRepayments: application.monthlyDebtRepayments,

    // Use the property's assessment value.
    // Fall back to asking price if no valid value exists.
    propertyValue:
      Number.isFinite(application.propertyValue) &&
      application.propertyValue > 0
        ? application.propertyValue
        : application.askingPrice,

    // AI valuation is separate from the property assessment value.
    // Do not substitute propertyValue for it.
    mlValuation: application.valuation,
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

// Retrieve the original Firestore application data for AI assessments.
export async function getRawApplicationById(
  id: string
): Promise<FirestoreApplication | undefined> {
  const applicationRef = doc(db, 'applications', id)

  const snapshot = await getDoc(applicationRef)

  if (!snapshot.exists()) {
    return undefined
  }

  return {
    id: snapshot.id,
    ...snapshot.data(),
  } as FirestoreApplication
}