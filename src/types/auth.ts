export type UserRole = 'broker' | 'underwriter' | 'admin'

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
}