const AI_API_URL = import.meta.env.VITE_AI_API_URL

export interface AICommitteePayload {
  gross_annual_income: number
  existing_monthly_debts: number
  deposit: number
  property_value: number
  requested_loan_amount: number

  interest_rate: number
  term_years: number
  first_time_buyer: boolean

  'Property Type': string
  County: string
  'BER Rating': string
  'Number of Bedrooms': number
  'Number of Bathrooms': number
  'Floor Area (m2)': number
  Area_grouped: string

  asking_price: number
}

export interface AICommitteeResponse {
  decision: string
  reasons: string[]
  conditions: string[]
  credit_memo: string

  affordability?: Record<string, unknown>
  valuation?: Record<string, unknown>
  macro?: Record<string, unknown>

  affordability_trail?: string
  valuation_trail?: string
  market_trail?: string
}

export class AIAPIError extends Error {
  response?: AICommitteeResponse
  status?: number

  constructor(
    message: string,
    status?: number,
    response?: AICommitteeResponse
  ) {
    super(message)
    this.name = 'AIAPIError'
    this.status = status
    this.response = response
  }
}

async function fetchAI(
  endpoint: string,
  options?: RequestInit
): Promise<Response> {
  if (!AI_API_URL) {
    throw new Error('AI API URL is not configured.')
  }

  return fetch(`${AI_API_URL}${endpoint}`, options)
}

// Check the API is available and wake the Render service.
export async function warmAIService(): Promise<void> {
  const response = await fetchAI('/health')

  if (!response.ok) {
    throw new Error('AI service is currently unavailable.')
  }
}

async function sendCommitteeRequest(
  payload: AICommitteePayload
): Promise<AICommitteeResponse> {
  const controller = new AbortController()

  const timeout = setTimeout(
    () => controller.abort(),
    150_000
  )

  try {
    const response = await fetchAI('/committee', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    })

    const text = await response.text()

   let data: AICommitteeResponse & { error?: string; message?: string; detail?: string }

    try {
      data = JSON.parse(text)
    } catch {
      throw new AIAPIError(
        `AI API returned an invalid response (${response.status}).`,
        response.status
      )
    }

    if (!response.ok) {
      const serverMessage = data?.error || data?.message || data?.detail
      throw new AIAPIError(
        serverMessage
          ? `AI assessment failed (${response.status}): ${serverMessage}`
          : `AI assessment failed (${response.status}).`,
        response.status,
        data
      )
    }

    return data
  } catch (error) {
    if (error instanceof AIAPIError) {
      throw error
    }

    if (error instanceof Error && error.name === 'AbortError') {
      throw new AIAPIError(
        'The AI assessment timed out. Please try again.'
      )
    }

    throw new AIAPIError(
      'Unable to connect to the AI service. Please try again.'
    )
  } finally {
    clearTimeout(timeout)
  }
}


export async function runCommitteeAssessment(
  payload: AICommitteePayload
): Promise<AICommitteeResponse> {
  try {
    return await sendCommitteeRequest(payload)
  } catch (error) {
    if (
      error instanceof AIAPIError &&
      (error.status === 400 || error.status === 500 || error.status === 502)
    ) {
      throw error
    }

    return sendCommitteeRequest(payload)
  }
}