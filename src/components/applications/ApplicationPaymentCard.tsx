import { useEffect, useState } from 'react'
import { getRawApplicationById } from '../../services/applicationService'
import type { PaymentInfo } from '../../types/application'

function formatPaidDate(value: unknown): string {
  if (!value) return 'Not available'

  let date: Date
  if (
    typeof value === 'object' &&
    value !== null &&
    'toDate' in value &&
    typeof (value as { toDate: unknown }).toDate === 'function'
  ) {
    date = (value as { toDate: () => Date }).toDate()
  } else {
    date = new Date(value as string | number | Date)
  }

  if (Number.isNaN(date.getTime())) return 'Not available'

  return date.toLocaleString('en-IE', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

export default function ApplicationPaymentCard({
  applicationId,
}: {
  applicationId: string
}) {
  const [payment, setPayment] = useState<PaymentInfo | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    getRawApplicationById(applicationId)
      .then((app) => {
        if (active) setPayment(app?.payment ?? null)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [applicationId])

  if (loading) return null

  const isPaid = payment?.status === 'paid'
  const amount =
    typeof payment?.amount === 'number' ? payment.amount / 100 : 49
  const currency = (payment?.currency || 'EUR').toUpperCase()

  return (
    <section className="rounded-xl border border-al-border bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Application Fee Payment
          </h2>
          <p className="mt-1 text-sm text-al-muted">
            Stripe payment status for this mortgage application.
          </p>
        </div>

        <span
          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
            isPaid
              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
              : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
          }`}
        >
          {isPaid ? 'Paid' : payment?.status === 'pending' ? 'Pending' : 'Unpaid'}
        </span>
      </div>

      {payment && (
        <div className="mt-4 grid gap-4 border-t border-al-border pt-4 sm:grid-cols-3 dark:border-slate-800">
          <div>
            <p className="text-xs text-al-muted">Amount</p>
            <p className="mt-1 text-sm font-medium text-gray-900 dark:text-slate-100">
              {new Intl.NumberFormat('en-IE', {
                style: 'currency',
                currency,
              }).format(amount)}
            </p>
          </div>

          <div>
            <p className="text-xs text-al-muted">Paid At</p>
            <p className="mt-1 text-sm font-medium text-gray-900 dark:text-slate-100">
              {isPaid ? formatPaidDate(payment.paid_at) : '—'}
            </p>
          </div>

          <div>
            <p className="text-xs text-al-muted">Payment Intent ID</p>
            <p className="mt-1 break-all font-mono text-xs text-gray-700 dark:text-slate-300">
              {payment.payment_intent_id || '—'}
            </p>
          </div>
        </div>
      )}
    </section>
  )
}