import type { Application } from '../../types/application'

import {
  calculateLoanAssessment,
} from '../../utils/loanCalculations'

interface FinancialAssessmentProps {
  application: Application
}

function getNumericValuation(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value
  }

  if (typeof value === 'object' && value !== null) {
    const obj = value as Record<string, unknown>
    const candidate = Number(obj.predicted_value ?? obj.verified_collateral_value ?? obj.value)
    if (Number.isFinite(candidate) && candidate > 0) {
      return candidate
    }
  }

  return undefined
}

function FinancialAssessment({
  application,
}: FinancialAssessmentProps) {
  const numericMlValuation = getNumericValuation(application.mlValuation)

  const safeApplication: Application = {
    ...application,
    mlValuation: numericMlValuation,
  }

  const assessment = calculateLoanAssessment(safeApplication)

  const propertyValue = Number.isFinite(assessment.propertyValue) && assessment.propertyValue > 0
    ? assessment.propertyValue
    : numericMlValuation ?? application.propertyValue ?? application.askingPrice ?? 0

  const loanToValue = Number.isFinite(assessment.loanToValue)
    ? assessment.loanToValue
    : propertyValue > 0
      ? (application.requestedMortgage / propertyValue) * 100
      : 0

  const loanToIncome = Number.isFinite(assessment.loanToIncome)
    ? assessment.loanToIncome
    : application.grossIncome > 0
      ? application.requestedMortgage / application.grossIncome
      : 0

  const equity = Number.isFinite(assessment.equity)
    ? assessment.equity
    : propertyValue - application.requestedMortgage

  function formatCurrency(value: number) {
    if (!Number.isFinite(value)) return 'Not available'

    return new Intl.NumberFormat('en-IE', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0,
    }).format(value)
  }

  function getLTVStatus(ltv: number) {
    if (ltv <= 80) {
      return {
        label: 'Lower LTV',
        colour: 'text-green-800 bg-green-100 dark:text-green-200 dark:bg-green-950/70',
      }
    }

    if (ltv <= 90) {
      return {
        label: 'Elevated LTV',
        colour: 'text-amber-800 bg-amber-100 dark:text-amber-200 dark:bg-amber-950/70',
      }
    }

    return {
      label: 'High LTV',
      colour: 'text-red-800 bg-red-100 dark:text-red-200 dark:bg-red-950/70',
    }
  }

  const ltvStatus = getLTVStatus(loanToValue)

  return (
    <section className="rounded-lg border border-al-border bg-white p-6">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">
          Financial Assessment
        </h2>

        <p className="mt-1 text-sm text-al-muted">
          Preliminary financial and property assessment.
        </p>
      </div>

      {/* Main metrics */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* LTV */}
        <div className="rounded-lg border border-al-border p-4">
          <p className="text-sm text-al-muted">
            Loan-to-Value (LTV)
          </p>

          <p className="mt-2 text-2xl font-bold text-gray-900">
            {Number.isFinite(loanToValue) ? `${loanToValue.toFixed(2)}%` : 'N/A'}
          </p>

          <span
            className={`mt-3 inline-block rounded-full px-2.5 py-1 text-xs font-medium ${ltvStatus.colour}`}
          >
            {ltvStatus.label}
          </span>
        </div>

        {/* LTI */}
        <div className="rounded-lg border border-al-border p-4">
          <p className="text-sm text-al-muted">
            Loan-to-Income (LTI)
          </p>

          <p className="mt-2 text-2xl font-bold text-gray-900">
            {Number.isFinite(loanToIncome) ? `${loanToIncome.toFixed(2)}x` : 'N/A'}
          </p>

          <p className="mt-3 text-xs text-al-muted">
            Mortgage relative to gross annual income.
          </p>
        </div>

        {/* Equity */}
        <div className="rounded-lg border border-al-border p-4">
          <p className="text-sm text-al-muted">
            Estimated Equity
          </p>

          <p className="mt-2 text-2xl font-bold text-gray-900">
            {formatCurrency(equity)}
          </p>

          <p className="mt-3 text-xs text-al-muted">
            Estimated property value minus mortgage.
          </p>
        </div>
      </div>

      {/* Property valuation */}
      <div className="mt-6 border-t border-al-border pt-5">
        <h3 className="text-sm font-semibold text-gray-900">
          Property Valuation
        </h3>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <p className="text-xs text-al-muted">
              Asking Price
            </p>

            <p className="mt-1 font-medium text-gray-900">
              {formatCurrency(application.askingPrice)}
            </p>
          </div>

          <div>
            <p className="text-xs text-al-muted">
              ML Valuation
            </p>

            <p className="mt-1 font-medium text-gray-900">
              {numericMlValuation !== undefined
                ? formatCurrency(numericMlValuation)
                : 'Not available'}
            </p>
          </div>

          <div>
            <p className="text-xs text-al-muted">
              Assessment Value Used
            </p>

            <p className="mt-1 font-medium text-gray-900">
              {formatCurrency(propertyValue)}
            </p>
          </div>
        </div>
      </div>

      {/* Financial information */}
      <div className="mt-6 border-t border-al-border pt-5">
        <h3 className="text-sm font-semibold text-gray-900">
          Applicant Financial Information
        </h3>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <p className="text-xs text-al-muted">
              Gross Annual Income
            </p>

            <p className="mt-1 font-medium text-gray-900">
              {formatCurrency(application.grossIncome)}
            </p>
          </div>

          <div>
            <p className="text-xs text-al-muted">
              Existing Debt Balance
            </p>

            <p className="mt-1 font-medium text-gray-900">
              {formatCurrency(application.existingDebt)}
            </p>
          </div>

          <div>
            <p className="text-xs text-al-muted">
              Deposit
            </p>

            <p className="mt-1 font-medium text-gray-900">
              {formatCurrency(application.deposit)}
            </p>
          </div>
        </div>
      </div>

      <p className="mt-6 rounded-md bg-al-soft p-3 text-xs text-al-muted">
        These figures are preliminary calculations using the
        available application data. They do not represent a
        final lending decision.
      </p>
    </section>
  )
}

export default FinancialAssessment