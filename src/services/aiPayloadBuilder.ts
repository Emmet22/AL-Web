import type { FirestoreApplication } from '../types/application'
import type { AICommitteePayload } from './aiService'

export function buildAICommitteePayload(
  application: FirestoreApplication
): AICommitteePayload {
  const requiredFields: [string, unknown][] = [
    ['Gross annual income', application.gross_income],
    ['Monthly debt repayments', application.monthly_debt_repayments],
    ['Deposit', application.deposit],
    ['Property value', application.property_value],
    ['Requested loan amount', application.loan_amount],
    ['Loan term', application.loan_term],
    ['Property type', application.property_type],
    ['County', application.county],
    ['BER rating', application.ber_rating],
    ['Number of bedrooms', application.bedrooms],
    ['Number of bathrooms', application.bathrooms],
    ['Floor area', application.property_size],
    ['Area group', application.area_grouped],
    ['Asking price', application.asking_price],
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
    application.gross_income,
    application.monthly_debt_repayments,
    application.deposit,
    application.property_value,
    application.loan_amount,
    application.loan_term,
    application.bedrooms,
    application.bathrooms,
    application.property_size,
    application.asking_price,
  ]

  if (numericFields.some(value => !Number.isFinite(value))) {
    throw new Error('Some application fields contain invalid numeric values.')
  }

  const outOfRangeFields: string[] = []

  if (application.gross_income <= 0) outOfRangeFields.push(`gross_income (${application.gross_income})`)
  if (application.property_value <= 0) outOfRangeFields.push(`property_value (${application.property_value})`)
  if (application.loan_amount <= 0) outOfRangeFields.push(`loan_amount (${application.loan_amount})`)
  if (application.loan_term <= 0) outOfRangeFields.push(`loan_term (${application.loan_term})`)
  if (application.property_size <= 0) outOfRangeFields.push(`property_size (${application.property_size})`)
  if (application.bedrooms! < 0) outOfRangeFields.push(`bedrooms (${application.bedrooms})`)
  if (application.bathrooms! < 0) outOfRangeFields.push(`bathrooms (${application.bathrooms})`)
  if (application.deposit < 0) outOfRangeFields.push(`deposit (${application.deposit})`)
  if (application.monthly_debt_repayments < 0) outOfRangeFields.push(`monthly_debt_repayments (${application.monthly_debt_repayments})`)

  if (outOfRangeFields.length > 0) {
    throw new Error(
      `Out of range application values: ${outOfRangeFields.join(', ')}.`
    )
  }

  // Property value and asking price must be within 2%.
  const priceDifference =
    Math.abs(application.property_value - application.asking_price) /
    application.property_value

  if (priceDifference > 0.02) {
    throw new Error(
      'Property value and asking price differ by more than 2%. Please check the application.'
    )
  }

  // Deposit + requested loan must be within 2% of property value.
  const fundingDifference =
    Math.abs(
      application.deposit +
      application.loan_amount -
      application.property_value
    ) / application.property_value

  if (fundingDifference > 0.02) {
    throw new Error(
      'The deposit and requested loan amount do not match the property value. Please check the application.'
    )
  }

  return {
    gross_annual_income: application.gross_income,
    existing_monthly_debts: application.monthly_debt_repayments,
    deposit: application.deposit,
    property_value: application.property_value,
    requested_loan_amount: application.loan_amount,

    interest_rate: 4.0,
    term_years: application.loan_term,
    first_time_buyer: application.first_time_buyer ?? false,

    property_type: application.property_type,
    county: application.county!,
    ber_rating: application.ber_rating,
    number_of_bedrooms: application.bedrooms!,
    number_of_bathrooms: application.bathrooms!,
    property_size: application.property_size,
    area_grouped: application.area_grouped!,

    asking_price: application.asking_price,
  }
}