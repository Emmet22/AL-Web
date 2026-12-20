import { Navigate } from 'react-router'

import { useAuth } from '../../context/AuthContext'
import type { UserRole } from '../../types/auth'

interface ProtectedRouteProps {
  allowedRole: UserRole
  children: React.ReactNode
}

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

// Route guard: only renders children if the user is logged in and has the right role
function ProtectedRoute({
  allowedRole,
  children,
}: ProtectedRouteProps) {
  const { user, loading } = useAuth()

  // Wait for Firebase auth check to finish before redirecting
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-al-page">
        <p className="text-sm text-al-muted">
          Loading...
        </p>
      </div>
    )
  }

  // Not signed in then send to login page (replace prevents going back to the protected URL)
  if (!user) {
    return <Navigate to="/login" replace />
  }

  // Signed in, but wrong role then redirect to their own dashboard
  if (user.role !== allowedRole) {
    return <Navigate to={getDashboardPath(user.role)} replace />
  }

  // Authorised then render the dashboard/page
  return children
}

export default ProtectedRoute