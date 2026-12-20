import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'

import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth'

import { auth } from '../services/firebase'
import type { User, UserRole } from '../types/auth'

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<User>
  logout: () => Promise<void>
}

// Holds auth state and actions shared across the whole app
const AuthContext = createContext<AuthContextType | undefined>(
  undefined,
)

interface AuthProviderProps {
  children: ReactNode
}

// Type guard: confirms the Firebase role claim is one of the 3 allowed roles
function isUserRole(role: unknown): role is UserRole {
  return role === 'broker' || role === 'underwriter' || role === 'admin'
}

export function AuthProvider({
  children,
}: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  // Reads the role custom claim from Firebase token and builds the User object
  async function createUserFromFirebase(
    firebaseUser: import('firebase/auth').User,
  ): Promise<User> {
    const tokenResult = await firebaseUser.getIdTokenResult()
    const role = tokenResult.claims.role

    if (!isUserRole(role)) {
      throw new Error(
        'This account does not have access to AL-Web.',
      )
    }

    return {
      id: firebaseUser.uid,
      name: firebaseUser.displayName ?? firebaseUser.email ?? 'User',
      email: firebaseUser.email ?? '',
      role,
    }
  }

  // Runs once on app load to keep React user state in sync with Firebase
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      async (firebaseUser) => {
        try {
          if (!firebaseUser) {
            setUser(null)
            return
          }

          const authenticatedUser =
            await createUserFromFirebase(firebaseUser)
          setUser(authenticatedUser)
        } catch (error) {
          console.error(
            'Failed to restore authenticated user:',
            error,
          )
          setUser(null)
          await signOut(auth)
        } finally {
          setLoading(false)
        }
      },
    )

    return unsubscribe
  }, [])

  // Signs in with Firebase Auth, validates the role claim, and updates state
  async function login(
    email: string,
    password: string,
  ): Promise<User> {
    const credential = await signInWithEmailAndPassword(
      auth,
      email,
      password,
    )

    const authenticatedUser =
      await createUserFromFirebase(credential.user)

    setUser(authenticatedUser)

    return authenticatedUser
  }

  async function logout() {
    await signOut(auth)
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// Custom hook so any component can access auth state/functions via useAuth()
export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error(
      'useAuth must be used inside an AuthProvider',
    )
  }

  return context
}