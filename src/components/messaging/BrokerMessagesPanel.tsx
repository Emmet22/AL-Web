import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  sendBrokerReply,
  watchConversation,
  type ApplicationMessage,
} from '../../services/messageService'

interface BrokerMessagesPanelProps {
  applicationId: string
}

function formatMessageTime(value: unknown): string {
  if (!value) return 'Sending...'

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

  if (Number.isNaN(date.getTime())) return ''

  return date.toLocaleString('en-IE', {
    dateStyle: 'short',
    timeStyle: 'short',
  })
}

export default function BrokerMessagesPanel({
  applicationId,
}: BrokerMessagesPanelProps) {
  const [messages, setMessages] = useState<ApplicationMessage[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)

  const bottomRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    setLoading(true)
    setError(null)

    const unsubscribe = watchConversation(
      applicationId,
      (items) => {
        setMessages(items)
        setLoading(false)
      },
      (err) => {
        setError(err.message || 'Unable to load conversation.')
        setLoading(false)
      }
    )

    return () => unsubscribe()
  }, [applicationId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length])

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const trimmed = draft.trim()
    if (!trimmed || sending) return

    try {
      setSending(true)
      setError(null)
      await sendBrokerReply(applicationId, trimmed)
      setDraft('')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to send reply. Make sure you are the assigned broker.'
      )
    } finally {
      setSending(false)
    }
  }

  return (
    <section className="rounded-xl border border-al-border bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          Borrower Messages
        </h2>
        <p className="mt-1 text-sm text-al-muted">
          Communicate directly with the borrower about this application. Messages cannot be edited or deleted once sent.
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800/60 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}

      <div className="max-h-96 space-y-3 overflow-y-auto rounded-lg border border-al-border bg-gray-50 p-4 dark:border-slate-800 dark:bg-slate-950/50">
        {loading ? (
          <p className="text-sm text-al-muted">Loading messages...</p>
        ) : messages.length === 0 ? (
          <p className="text-sm text-al-muted">
            No messages yet. Replies you send will appear in the borrower's mobile app right away.
          </p>
        ) : (
          messages.map((msg) => {
            const isBroker = !msg.from_borrower
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isBroker ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-xl px-4 py-2.5 text-sm shadow-sm ${
                    isBroker
                      ? 'bg-al-navy text-white'
                      : 'border border-gray-200 bg-white text-gray-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
                  }`}
                >
                  <p className="mb-1 text-xs font-semibold opacity-80">
                    {msg.sender_name}
                  </p>
                  <p className="whitespace-pre-wrap break-words leading-5">
                    {msg.text}
                  </p>
                  <p className="mt-1.5 text-right text-[11px] opacity-70">
                    {formatMessageTime(msg.sent_at)}
                  </p>
                </div>
              </div>
            )
          })
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Type a reply to the borrower..."
          disabled={sending}
          className="flex-1 rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 outline-none transition focus:border-al-navy focus:ring-2 focus:ring-al-navy/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder-slate-400"
        />
        <button
          type="submit"
          disabled={sending || !draft.trim()}
          className="rounded-lg bg-al-navy px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {sending ? 'Sending...' : 'Send Reply'}
        </button>
      </form>
    </section>
  )
}