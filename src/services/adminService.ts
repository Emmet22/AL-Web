import { auth } from './firebase'
import type {
  ManagedUser,
  ManagedUserApiResponse,
  ManagedUserRole,
} from '../types/admin'

const CORE_API_URL =
  import.meta.env.VITE_CORE_API_URL || 'http://localhost:5000'

/**
 * Set to false once Conor deploys GET /admin/users and PATCH /admin/users/:uid/status
 */
const USE_MOCK_ADMIN_USERS = true

let mockUsers: ManagedUser[] = [
  {
    uid: 'mock-admin-1',
    email: 'admin@agenticlender.ie',
    name: 'Admin User',
    role: 'admin',
    disabled: false,
    createdAt: '2026-10-01T09:00:00Z',
    lastSignInAt: '2026-12-19T14:30:00Z',
  },
  {
    uid: 'mock-uw-1',
    email: 'underwriter@agenticlender.ie',
    name: 'Sarah Murphy',
    role: 'underwriter',
    disabled: false,
    createdAt: '2026-10-05T10:15:00Z',
    lastSignInAt: '2026-12-18T16:45:00Z',
  },
  {
    uid: 'mock-broker-1',
    email: 'broker@agenticlender.ie',
    name: 'Conor Kelly',
    role: 'broker',
    disabled: false,
    createdAt: '2026-10-12T11:20:00Z',
    lastSignInAt: '2026-12-19T11:10:00Z',
  },
  {
    uid: 'mock-borrower-1',
    email: 'demo@agenticlender.ie',
    name: 'Emma Walsh',
    role: 'borrower',
    disabled: false,
    createdAt: '2026-11-02T08:50:00Z',
    lastSignInAt: '2026-12-17T09:05:00Z',
  },
  {
    uid: 'mock-broker-2',
    email: 'old.broker@agenticlender.ie',
    name: 'Mark Doyle',
    role: 'broker',
    disabled: true,
    createdAt: '2026-09-20T14:00:00Z',
    lastSignInAt: '2026-11-15T17:20:00Z',
  },
]

function mapUser(raw: ManagedUserApiResponse): ManagedUser {
  return {
    uid: raw.uid,
    email: raw.email,
    name: raw.name || raw.email.split('@')[0],
    role: raw.role,
    disabled: Boolean(raw.disabled),
    createdAt: raw.created_at ?? null,
    lastSignInAt: raw.last_sign_in_at ?? null,
  }
}

async function getAuthHeaders(): Promise<HeadersInit> {
  const user = auth.currentUser
  if (!user) {
    throw new Error('You must be signed in to perform admin actions.')
  }

  const token = await user.getIdToken()
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  }
}

export async function fetchAdminUsers(
  roleFilter?: ManagedUserRole | 'all',
): Promise<ManagedUser[]> {
  if (USE_MOCK_ADMIN_USERS) {
    await new Promise((resolve) => setTimeout(resolve, 250))
    return roleFilter && roleFilter !== 'all'
      ? mockUsers.filter((u) => u.role === roleFilter)
      : [...mockUsers]
  }

  const headers = await getAuthHeaders()
  const params = new URLSearchParams()

  if (roleFilter && roleFilter !== 'all') {
    params.set('role', roleFilter)
  }

  const query = params.toString()
  const url = `${CORE_API_URL}/admin/users${query ? `?${query}` : ''}`

  const response = await fetch(url, { headers })

  if (!response.ok) {
    const body = await response.json().catch(() => null)
    throw new Error(body?.error || `Failed to load users (${response.status})`)
  }

  const data: ManagedUserApiResponse[] = await response.json()
  return data.map(mapUser)
}

export async function setUserDisabledStatus(
  uid: string,
  disabled: boolean,
): Promise<ManagedUser> {
  if (USE_MOCK_ADMIN_USERS) {
    await new Promise((resolve) => setTimeout(resolve, 200))
    const index = mockUsers.findIndex((u) => u.uid === uid)
    if (index === -1) {
      throw new Error('User not found.')
    }
    const updated = { ...mockUsers[index], disabled }
    mockUsers = mockUsers.map((u) => (u.uid === uid ? updated : u))
    return updated
  }

  const headers = await getAuthHeaders()

  const response = await fetch(`${CORE_API_URL}/admin/users/${uid}/status`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify({ disabled }),
  })

  if (!response.ok) {
    const body = await response.json().catch(() => null)
    throw new Error(
      body?.error || `Failed to update user status (${response.status})`,
    )
  }

  const data: ManagedUserApiResponse = await response.json()
  return mapUser(data)
}