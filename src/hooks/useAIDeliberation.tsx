import { useCallback, useEffect, useState } from 'react'

import { getRawApplicationById } from '../services/applicationService'
import { buildAICommitteePayload } from '../services/aiPayloadBuilder'
import {
  runCommitteeAssessment,
  warmAIService,
  AIAPIError,
  type AICommitteeResponse,
} from '../services/aiService'

import type { FirestoreApplication } from '../types/application'

interface AIDeliberationState {
  application: FirestoreApplication | null
  result: AICommitteeResponse | null

  loadingApplication: boolean
  serviceReady: boolean
  assessing: boolean

  error: string | null
  runAssessment: () => Promise<void>
}

export function useAIDeliberation(
  applicationId: string | undefined
): AIDeliberationState {
  const [application, setApplication] =
    useState<FirestoreApplication | null>(null)

  const [result, setResult] =
    useState<AICommitteeResponse | null>(null)

  const [loadingApplication, setLoadingApplication] = useState(true)
  const [serviceReady, setServiceReady] = useState(false)
  const [assessing, setAssessing] = useState(false)

  const [error, setError] = useState<string | null>(null)

  // Load application and warm AI service.
  useEffect(() => {
    let cancelled = false

    async function initialise() {
      setLoadingApplication(true)

      try {
        if (!applicationId) {
          throw new Error('Application ID is missing.')
        }

        const data = await getRawApplicationById(applicationId)

        if (!data) {
          throw new Error('Application could not be found.')
        }

        if (!cancelled) {
          setApplication(data)
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load application.'
          )
        }
      } finally {
        if (!cancelled) {
          setLoadingApplication(false)
        }
      }

      try {
        await warmAIService()

        if (!cancelled) {
          setServiceReady(true)
        }
      } catch {
        if (!cancelled) {
          setServiceReady(false)
        }
      }
    }

    initialise()

    return () => {
      cancelled = true
    }
  }, [applicationId])

  // Run AI committee assessment.
  const runAssessment = useCallback(async () => {
    if (!application || assessing) return

    setError(null)
    setResult(null)

    try {
      const payload = buildAICommitteePayload(application)

      setAssessing(true)

      const response = await runCommitteeAssessment(payload)

      setResult(response)
    } catch (err) {
      if (err instanceof AIAPIError) {
        // Preserve structured partial responses, such as a 502 response.
        if (err.response) {
          setResult(err.response)
        }

        setError(err.message)
      } else {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to run AI assessment.'
        )
      }
    } finally {
      setAssessing(false)
    }
  }, [application, assessing])

  return {
    application,
    result,
    loadingApplication,
    serviceReady,
    assessing,
    error,
    runAssessment,
  }
}