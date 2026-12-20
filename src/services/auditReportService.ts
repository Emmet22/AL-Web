import jsPDF from 'jspdf'
import type { FirestoreApplication } from '../types/application'

type AuditData = Record<string, unknown>

const CURRENCY_FORMATTER = new Intl.NumberFormat('en-IE', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 2,
})

const DATE_FORMATTER = new Intl.DateTimeFormat('en-IE', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

const PAGE_WIDTH = 210
const PAGE_HEIGHT = 297
const MARGIN = 18
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2

function getValue(value: unknown): string {
  if (value === null || value === undefined || value === '') {
    return 'Not available'
  }

  if (typeof value === 'boolean') {
    return value ? 'Yes' : 'No'
  }

  if (typeof value === 'object') {
    return JSON.stringify(value)
  }

  return String(value)
}

function getNumber(value: unknown): number | undefined {
  const number = Number(value)

  return Number.isFinite(number) ? number : undefined
}

function formatCurrency(value: unknown): string {
  const number = getNumber(value)

  return number === undefined
    ? 'Not available'
    : CURRENCY_FORMATTER.format(number)
}

function formatPercentage(value: unknown): string {
  const number = getNumber(value)

  if (number === undefined) return 'Not available'

  return `${(number * 100).toFixed(2)}%`
}

function formatPercentValue(value: unknown): string {
  const number = getNumber(value)

  if (number === undefined) return 'Not available'

  return `${number.toFixed(2)}%`
}

function formatDate(value: unknown): string {
  if (!value) return 'Not available'

  let date: Date

  if (
    typeof value === 'object' &&
    value !== null &&
    'toDate' in value &&
    typeof value.toDate === 'function'
  ) {
    date = value.toDate() as Date
  } else {
    date = new Date(value as string | number | Date)
  }

  return Number.isNaN(date.getTime())
    ? 'Not available'
    : DATE_FORMATTER.format(date)
}

function getObject(value: unknown): AuditData {
  if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
    return value as AuditData
  }

  return {}
}

function getStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return []

  return value.map(getValue)
}

class AuditPDF {
  private doc: jsPDF
  private y = MARGIN

  constructor() {
    this.doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    })
  }

  private checkPageSpace(requiredSpace = 12) {
    if (this.y + requiredSpace > PAGE_HEIGHT - 20) {
      this.doc.addPage()
      this.y = MARGIN
    }
  }

  private addTitle(title: string) {
    this.doc.setFont('helvetica', 'bold')
    this.doc.setFontSize(19)
    this.doc.setTextColor(25, 45, 75)

    this.doc.text(title, MARGIN, this.y)

    this.y += 9

    this.doc.setDrawColor(190, 200, 215)
    this.doc.line(MARGIN, this.y, PAGE_WIDTH - MARGIN, this.y)

    this.y += 10
  }

  private addSection(title: string) {
    this.checkPageSpace(18)

    this.y += 3

    this.doc.setFont('helvetica', 'bold')
    this.doc.setFontSize(12)
    this.doc.setTextColor(30, 55, 85)

    this.doc.text(title, MARGIN, this.y)

    this.y += 7
  }

  private addRow(label: string, value: unknown) {
    const formattedValue = getValue(value)

    this.doc.setFontSize(9)
    this.doc.setFont('helvetica', 'bold')
    this.doc.setTextColor(70, 80, 95)

    const labelWidth = 58

    this.doc.text(label, MARGIN, this.y)

    this.doc.setFont('helvetica', 'normal')
    this.doc.setTextColor(35, 40, 50)

    const lines = this.doc.splitTextToSize(
      formattedValue,
      CONTENT_WIDTH - labelWidth
    )

    this.checkPageSpace(Math.max(6, lines.length * 4.5))

    this.doc.text(lines, MARGIN + labelWidth, this.y)

    this.y += Math.max(6, lines.length * 4.5)
  }

  private addParagraph(text: string) {
    if (!text.trim()) return

    const lines = this.doc.splitTextToSize(text, CONTENT_WIDTH)

    this.checkPageSpace(lines.length * 4.5)

    this.doc.setFont('helvetica', 'normal')
    this.doc.setFontSize(9)
    this.doc.setTextColor(45, 50, 60)

    this.doc.text(lines, MARGIN, this.y)

    this.y += lines.length * 4.5 + 3
  }

  private addList(items: string[]) {
    if (items.length === 0) {
      this.addParagraph('None recorded.')
      return
    }

    for (const item of items) {
      this.addParagraph(`• ${item}`)
    }
  }

  private addFooter() {
    const totalPages = this.doc.getNumberOfPages()

    for (let page = 1; page <= totalPages; page++) {
      this.doc.setPage(page)

      this.doc.setFont('helvetica', 'normal')
      this.doc.setFontSize(8)
      this.doc.setTextColor(130, 130, 130)

      this.doc.text(
        'Agentic Lender | Confidential Audit Report',
        MARGIN,
        PAGE_HEIGHT - 10
      )

      this.doc.text(
        `Page ${page} of ${totalPages}`,
        PAGE_WIDTH - MARGIN,
        PAGE_HEIGHT - 10,
        { align: 'right' }
      )
    }
  }

  generate(application: FirestoreApplication) {
    const aiResult = getObject(application.ai_result)
    const affordability = getObject(aiResult.affordability)
    const valuation = getObject(aiResult.valuation)
    const settlement = getObject(application.settlement)

    // Report heading
    this.addTitle('Loan Application Audit Report')

    this.addRow(
      'Application reference',
      application.reference_number ?? application.id
    )

    this.addRow('Applicant', application.applicant_name)
    this.addRow('Application ID', application.id)
    this.addRow('Current status', application.status)
    this.addRow('Submitted', formatDate(application.created_at))

    // Property information
    this.addSection('1. Property Information')

    this.addRow('Address', application.property_address)
    this.addRow('County', application.county)
    this.addRow('Property type', application.property_type)
    this.addRow('BER rating', application.ber_rating)
    this.addRow('Bedrooms', application.bedrooms)
    this.addRow('Bathrooms', application.bathrooms)
    this.addRow(
      'Floor area',
      application.property_size ? `${application.property_size} m²` : undefined
    )
    this.addRow('Asking price', formatCurrency(application.asking_price))
    this.addRow('Property value', formatCurrency(application.property_value))

    // Financial information
    this.addSection('2. Financial Information')

    this.addRow('Gross annual income', formatCurrency(application.gross_income))
    this.addRow('Existing debt', formatCurrency(application.existing_debt))
    this.addRow(
      'Monthly debt repayments',
      formatCurrency(application.monthly_debt_repayments)
    )
    this.addRow('Deposit', formatCurrency(application.deposit))
    this.addRow('Requested loan', formatCurrency(application.loan_amount))
    this.addRow(
      'Loan term',
      application.loan_term ? `${application.loan_term} years` : undefined
    )
    this.addRow('First-time buyer', application.first_time_buyer)

    // AI committee assessment
    this.addSection('3. AI Committee Assessment')

    this.addRow('AI recommendation', aiResult.decision)
    this.addRow('Assessment date', formatDate(application.ai_deliberated_at))

    this.doc.setFont('helvetica', 'bold')
    this.doc.setFontSize(9)
    this.doc.setTextColor(60, 65, 75)
    this.doc.text('Reasons', MARGIN, this.y)
    this.y += 5

    this.addList(getStringArray(aiResult.reasons))

    this.doc.setFont('helvetica', 'bold')
    this.doc.setFontSize(9)
    this.doc.text('Recommended conditions', MARGIN, this.y)
    this.y += 5

    this.addList(getStringArray(aiResult.conditions))

    // Affordability
    this.addSection('4. Affordability Assessment')

    this.addRow(
      'Monthly repayment',
      formatCurrency(affordability.monthly_repayment)
    )
    this.addRow(
      'Stressed monthly repayment',
      formatCurrency(affordability.stressed_monthly_repayment)
    )
    this.addRow('Debt-to-income ratio', formatPercentage(affordability.dti_ratio))
    this.addRow(
      'Stressed DTI ratio',
      formatPercentage(affordability.stressed_dti_ratio)
    )
    this.addRow('Loan-to-value ratio', formatPercentage(affordability.ltv_ratio))
    this.addRow('Loan-to-income ratio', formatNumber(affordability.lti_ratio))
    this.addRow(
      'Net disposable surplus',
      formatCurrency(affordability.net_disposable_surplus)
    )
    this.addRow(
      'Stressed disposable surplus',
      formatCurrency(affordability.stressed_net_disposable_surplus)
    )
    this.addRow('Within regulatory limits', affordability.within_regulatory_limits)

    this.addRow(
      'Regulatory flags',
      getStringArray(affordability.regulatory_flags).join(', ') || 'None recorded'
    )

    this.addRow(
      'Warnings',
      getStringArray(affordability.warnings).join(', ') || 'None recorded'
    )

    // Valuation
    this.addSection('5. Property Valuation Assessment')

    this.addRow('Asking price', formatCurrency(valuation.asking_price))
    this.addRow('Predicted value', formatCurrency(valuation.predicted_value))
    this.addRow(
      'Verified collateral value',
      formatCurrency(valuation.verified_collateral_value)
    )
    this.addRow(
      'Percentage difference',
      formatPercentValue(valuation.percentage_difference)
    )
    this.addRow('Verified LTV', formatPercentage(valuation.verified_ltv))
    this.addRow('Conservative LTV', formatPercentage(valuation.conservative_ltv))

    // Credit memo
    this.addSection('6. AI Credit Memo')

    this.addParagraph(
      typeof aiResult.credit_memo === 'string'
        ? aiResult.credit_memo
        : 'No credit memo recorded.'
    )

    // Audit trails
    this.addSection('7. AI Audit Trails')

    this.addParagraph('Affordability assessment trail')
    this.addParagraph(getValue(aiResult.affordability_trail))

    this.addParagraph('Valuation assessment trail')
    this.addParagraph(getValue(aiResult.valuation_trail))

    this.addParagraph('Market assessment trail')
    this.addParagraph(getValue(aiResult.market_trail))

    // Underwriter decision
    this.addSection('8. Final Underwriter Decision')

    const decision = getObject(application.decision)

    this.addRow(
      'Decision outcome',
      typeof application.decision === 'string'
        ? application.decision
        : decision.outcome
    )

    this.addRow('Decision conditions', decision.conditions)
    this.addRow('Decision recorded by (UID)', application.decision_by)
    this.addRow('Decision timestamp', formatDate(application.decision_at))

    if (!application.decision) {
      this.addParagraph('No final underwriter decision has been recorded.')
    }

    // Blockchain
    this.addSection('9. Blockchain Settlement & Verification')

    if (Object.keys(settlement).length === 0) {
      this.addParagraph(
        'No blockchain settlement record is currently stored for this application.'
      )
    } else {
      this.addRow('Settlement status', settlement.status)
      this.addRow('Token ID', settlement.token_id ?? settlement.tokenId)
      this.addRow(
        'Loan note transaction',
        settlement.loan_note_tx_hash ?? settlement.loanNoteTxHash
      )
      this.addRow(
        'Audit transaction',
        settlement.audit_tx_hash ?? settlement.auditTxHash
      )
      this.addRow('Audit hash', settlement.audit_hash ?? settlement.auditHash)
      this.addRow(
        'Blockchain timestamp',
        formatDate(settlement.blockchain_timestamp ?? settlement.blockchainTimestamp)
      )
      this.addRow('Network', settlement.network)
      this.addRow(
        'Loan note contract',
        settlement.loan_note_contract_address ?? settlement.loanNoteContractAddress
      )
      this.addRow(
        'Audit registry contract',
        settlement.audit_registry_contract_address ?? settlement.auditRegistryContractAddress
      )
    }

    this.addFooter()

    const reference = application.reference_number ?? application.id

    this.doc.save(`Loan-Audit-Report-${reference}.pdf`)
  }
}

function formatNumber(value: unknown): string {
  const number = getNumber(value)

  return number === undefined ? 'Not available' : number.toFixed(2)
}

export function generateLoanAuditReport(
  application: FirestoreApplication
): void {
  const report = new AuditPDF()
  report.generate(application)
}