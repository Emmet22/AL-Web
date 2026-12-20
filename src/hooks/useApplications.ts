import { useEffect, useState } from 'react'

import {
  collection,
  onSnapshot,
  query,
  where,
  type Query,
} from 'firebase/firestore'

import { db } from '../services/firebase'
import { mapApplication } from '../services/applicationService'

import type {
  Role,
  Application,
} from '../types/application'

/**
 * Opens firestore applications collection, filters based on user login,
 * sorts newest applications first, and hands applications/loading/error
 * to any page that needs it
 */
export function useApplications(
  role: Role | undefined,
  uid: string | undefined
) {

  const [applications, setApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // safety - dont load unless user is logged in
    if (!role || !uid) {
      setApplications([])
      setLoading(false)
      setError(null)
      return
    }

    setLoading(true)
    setError(null)

    const applicationsRef = collection(db, 'applications')

    let applicationsQuery: Query

    // Underwriters can access every application.
    if (role === 'underwriter') {
      applicationsQuery = query(applicationsRef)
    }

    // Brokers can only access their own applications.
    else if (role === 'broker') {
      applicationsQuery = query(
        applicationsRef,
        where('broker_id', '==', uid)
      )
    }
    // safe default - return nothing
    else {
      setApplications([])
      setLoading(false)
      return
    }

    // real time listener, unlike fetch it stays open to automatically update wihtout page refreshing
    const unsubscribe = onSnapshot(
      applicationsQuery,

      (snapshot) => {
        // Sort Firestore documents by creation date.
        const sortedDocuments = [...snapshot.docs].sort((a, b) => {
          const dataA = a.data()
          const dataB = b.data()
          const dateA = (dataA.created_at ?? dataA.createdAt)?.toMillis?.() ?? 0
          const dateB = (dataB.created_at ?? dataB.createdAt)?.toMillis?.() ?? 0

          return dateB - dateA
        })

        // Convert Firestore documents into useable frontend applications.
        const results = sortedDocuments.map((document) =>
          mapApplication(document.id, document.data())
        )
        // update state
        setApplications(results)
        setError(null)
        setLoading(false)
      },

      (error) => {
        console.error('Failed to retrieve applications:', error)
        setError(error.message)
        setLoading(false)
      }

    )

    // close listener when you leave the page 
    return unsubscribe
  }, [role, uid])

  return {
    applications,
    loading,
    error,
  }
}