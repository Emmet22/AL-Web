import {
  useEffect,
  useState,
  type SubmitEvent,
} from 'react'

import { useNavigate } from 'react-router'

import { useAuth } from '../context/AuthContext'
import ThemeToggle from '../components/common/ThemeToggle'
import type { UserRole } from '../types/auth'

// Returns the dashboard route for a given user role
function getDashboardPath(role: UserRole) {
  if (role === 'admin') {
    return '/admin/users'
  }

  if (role === 'broker') {
    return '/broker/dashboard'
  }

  return '/underwriter/pipeline'
}

export default function Login() {
  const navigate = useNavigate()
  const { user, loading, login } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Redirect users who are already authenticated.
  useEffect(() => {
    if (loading || !user) return

    navigate(getDashboardPath(user.role), {
      replace: true,
    })
  }, [user, loading, navigate])

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault() // stop browser from reloading

    setError('')
    setIsSubmitting(true) // disable button so users cant double submit

    try {
      const authenticatedUser = await login(email, password)

      navigate(getDashboardPath(authenticatedUser.role), {
        replace: true,
      })
    } catch (error: unknown) {
      console.error('Login failed:', error)

      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? (error as { code?: string }).code
          : undefined

      // if admin deactivates account
      if (code === 'auth/user-disabled') {
        setError(
          'Your account has been deactivated. Please contact an administrator.',
        )
      } else {
        // wrong credentials
        setError('Unable to sign in. Check your email and password.')
      }
    } finally {
      setIsSubmitting(false) // reenable button 
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-al-page p-4 text-gray-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      {/* Theme toggle in top-right corner */}
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-md rounded-lg border border-al-border bg-white p-8 shadow-sm transition-colors dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="mb-8">
          <div className="flex h-11 w-11 items-center justify-center rounded-md bg-gray-900 dark:bg-al-navy">
            <span className="text-base font-bold text-white">AL</span>
          </div>

          <p className="mt-3 text-sm font-medium text-gray-900 dark:text-slate-100">
            Agentic Lender
          </p>

          <h1 className="mt-6 text-xl font-semibold text-gray-900 dark:text-slate-100">
            Sign in
          </h1>

          <p className="mt-2 text-sm text-al-muted dark:text-slate-400">
            Sign in to access the AL-Web portal.
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="mb-1 block text-sm font-medium text-gray-700 dark:text-slate-300"
            >
              Email
            </label>

            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              autoComplete="email"
              autoCapitalize="none"
              className="w-full rounded-md border border-al-border bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition-colors focus:border-al-navy focus:ring-1 focus:ring-al-navy dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-sky-400 dark:focus:ring-sky-400"
            />
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="mb-1 block text-sm font-medium text-gray-700 dark:text-slate-300"
            >
              Password
            </label>

            <input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              autoComplete="current-password"
              className="w-full rounded-md border border-al-border bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition-colors focus:border-al-navy focus:ring-1 focus:ring-al-navy dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-sky-400 dark:focus:ring-sky-400"
            />
          </div>

          {/* Error */}
          {error && (
            <div
              role="alert"
              className="rounded-md bg-red-50 p-3 text-sm text-al-error dark:border dark:border-red-800/60 dark:bg-red-950/60 dark:text-red-300"
            >
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-md bg-gray-900 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-al-navy dark:hover:bg-blue-800"
          >
            {isSubmitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  )
}