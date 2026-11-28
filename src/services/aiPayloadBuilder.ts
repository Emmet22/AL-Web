import type { FirestoreApplication } from '../types/application'
import type { AICommitteePayload } from './aiService'

export function buildAICommitteePayload(
  application: FirestoreApplication
): AICommitteePayload {
  const requiredFields: [string, unknown][] = [
    ['Gross annual income', application.grossIncome],
    ['Monthly debt repayments', application.monthlyDebtRepayments],
    ['Deposit', application.deposit],
    ['Property value', application.propertyValue],
    ['Requested loan amount', application.loanAmount],
    ['Loan term', application.loanTerm],
    ['Property type', application.propertyType],
    ['County', application.county],
    ['BER rating', application.berRating],
    ['Number of bedrooms', application.bedrooms],
    ['Number of bathrooms', application.bathrooms],
    ['Floor area', application.propertySize],
    ['Area group', application.areaGrouped],
    ['Asking price', application.askingPrice],
  ]

  const missingFields = requiredFields
    .filter(([, value]) => value === undefined || value === null || value === '')
    .map(([name]) => name)

  if (missingFields.length > 0) {
    throw new Error(
      `Missing application information: ${missingFields.join(', ')}.`
    )
  }

  const numericFields = [
    application.grossIncome,
    application.monthlyDebtRepayments,
    application.deposit,
    application.propertyValue,
    application.loanAmount,
    application.loanTerm,
    application.bedrooms,
    application.bathrooms,
    application.propertySize,
    application.askingPrice,
  ]

  if (numericFields.some(value => !Number.isFinite(value))) {
    throw new Error('Some application fields contain invalid numeric values.')
  }

  if (
    application.grossIncome <= 0 ||
    application.propertyValue <= 0 ||
    application.loanAmount <= 0 ||
    application.loanTerm <= 0 ||
    application.propertySize <= 0 ||
    application.bedrooms! < 0 ||
    application.bathrooms! < 0 ||
    application.deposit < 0 ||
    application.monthlyDebtRepayments < 0
  ) {
    throw new Error('One or more application values are outside valid ranges.')
  }

  // Property value and asking price must be within 2%.
  const priceDifference =
    Math.abs(application.propertyValue - application.askingPrice) /
    application.propertyValue

  if (priceDifference > 0.02) {
    throw new Error(
      'Property value and asking price differ by more than 2%. Please check the application.'
    )
  }

  // Deposit + requested loan must be within 2% of property value.
  const fundingDifference =
    Math.abs(
      application.deposit +
      application.loanAmount -
      application.propertyValue
    ) / application.propertyValue

  if (fundingDifference > 0.02) {
    throw new Error(
      'The deposit and requested loan amount do not match the property value. Please check the application.'
    )
  }

  return {
    gross_annual_income: application.grossIncome,
    existing_monthly_debts: application.monthlyDebtRepayments,
    deposit: application.deposit,
    property_value: application.propertyValue,
    requested_loan_amount: application.loanAmount,

    interest_rate: 4.0,
    term_years: application.loanTerm,
    first_time_buyer: application.firstTimeBuyer ?? false,

    'Property Type': application.propertyType,
    County: application.county!,
    'BER Rating': application.berRating,
    'Number of Bedrooms': application.bedrooms!,
    'Number of Bathrooms': application.bathrooms!,
    'Floor Area (m2)': application.propertySize,
    Area_grouped: application.areaGrouped!,

    asking_price: application.askingPrice,
  }
}