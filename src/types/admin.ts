import type { UserRole } from './auth'

export type ManagedUserRole = UserRole | 'borrower'

export interface ManagedUser {
  uid: string
  email: string
  name: string
  role: ManagedUserRole
  disabled: boolean
  createdAt: string | null
  lastSignInAt: string | null
}

/** Canonical snake_case shape returned by AL-Core */
export interface ManagedUserApiResponse {
  uid: string
  email: string
  name?: string | null
  role: ManagedUserRole
  disabled: boolean
  created_at?: string | null
  last_sign_in_at?: string | null
}