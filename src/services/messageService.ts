import {
  addDoc,
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  where,
  type Unsubscribe,
} from 'firebase/firestore'
import { auth, db } from './firebase'

export interface ApplicationMessage {
  id: string
  application_id: string
  borrower_id: string
  sender_id: string
  from_borrower: boolean
  sender_name: string
  text: string
  sent_at?: unknown
}

export async function sendBrokerReply(
  applicationId: string,
  text: string
): Promise<void> {
  const broker = auth.currentUser
  if (!broker) {
    throw new Error('You must be signed in to send a message.')
  }

  const trimmed = text.trim()
  if (!trimmed) return

  const appSnap = await getDoc(doc(db, 'applications', applicationId))
  if (!appSnap.exists()) {
    throw new Error('Application not found.')
  }

  const appData = appSnap.data()
  const borrowerId = appData.borrower_id ?? appData.borrowerId

  if (!borrowerId) {
    throw new Error('This application is missing a borrower_id.')
  }

  // Must include ONLY these exact 7 fields to pass Firestore rules
  await addDoc(collection(db, 'messages'), {
    application_id: applicationId,
    borrower_id: borrowerId,
    sender_id: broker.uid,
    from_borrower: false,
    sender_name: broker.displayName || broker.email || 'Your broker',
    text: trimmed,
    sent_at: serverTimestamp(),
  })
}

export function watchConversation(
  applicationId: string,
  onUpdate: (messages: ApplicationMessage[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, 'messages'),
    where('application_id', '==', applicationId)
  )

  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ApplicationMessage, 'id'>),
        }))
        .sort((a, b) => {
          const toMs = (v: unknown) => {
            if (!v) return Number.MAX_SAFE_INTEGER // pending serverTimestamp goes last
            if (
              typeof v === 'object' &&
              v !== null &&
              'toMillis' in v &&
              typeof (v as { toMillis: unknown }).toMillis === 'function'
            ) {
              return (v as { toMillis: () => number }).toMillis()
            }
            const ms = new Date(v as string | number | Date).getTime()
            return Number.isNaN(ms) ? 0 : ms
          }
          return toMs(a.sent_at) - toMs(b.sent_at)
        })

      onUpdate(items)
    },
    (err) => {
      if (onError) onError(err)
    }
  )
}