import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from 'react-router'

import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import ProtectedRoute from './components/auth/ProtectedRoute'
import Layout from './components/layout/Layout'

import Login from './pages/Login'

import BrokerDashboard from './pages/broker/BrokerDashboard'
import BrokerApplications from './pages/broker/BrokerApplications'
import BrokerApplicationDetails from './pages/broker/BrokerApplicationDetails'

import UnderwriterDashboard from './pages/underwriter/UnderwriterDashboard'
import UnderwriterPipeline from './pages/underwriter/UnderwriterPipeline'
import UnderwriterApplicationDetails from './pages/underwriter/UnderwriterApplicationDetails'
import AIDeliberation from './pages/underwriter/AIDeliberation'
import LoanDecision from './pages/underwriter/LoanDecision'
import MacroStressTesting from './pages/underwriter/MacroStressTesting'
import AdminUsers from './pages/admin/AdminUsers'

/**
 * This function acts as a controler for the project, it wraps the app in global 
 * providers (e.g. theme provider for light/dark mode) and maps every URL to 
 * the right page using ProtectedRoute.
 */
function App() {
  return (
    <ThemeProvider> {/* ensures light/dark mode works on every page*/}
      <BrowserRouter> {/* turn on react router so pages change without refreshing browser*/}
        <AuthProvider> {/* makes user/loading/logout/login available to all routes */}
          <Routes>
            {/* Login */}
            <Route path="/login" element={<Login />} />

            {/* Broker Dashboard */}
            <Route
              path="/broker/dashboard"
              element={
                <ProtectedRoute allowedRole="broker">
                  <Layout role="broker">
                    <BrokerDashboard />
                  </Layout>
                </ProtectedRoute>
              }
            />

            {/* Broker Applications */}
            <Route
              path="/broker/applications"
              element={
                <ProtectedRoute allowedRole="broker">
                  <Layout role="broker">
                    <BrokerApplications />
                  </Layout>
                </ProtectedRoute>
              }
            />

            {/* Broker Application Details */}
            <Route
              path="/broker/applications/:id"
              element={
                <ProtectedRoute allowedRole="broker">
                  <Layout role="broker">
                    <BrokerApplicationDetails />
                  </Layout>
                </ProtectedRoute>
              }
            />

            {/* Underwriter Dashboard */}
            <Route
              path="/underwriter/dashboard"
              element={
                <ProtectedRoute allowedRole="underwriter">
                  <Layout role="underwriter">
                    <UnderwriterDashboard />
                  </Layout>
                </ProtectedRoute>
              }
            />

            {/* Underwriter Pipeline */}
            <Route
              path="/underwriter/pipeline"
              element={
                <ProtectedRoute allowedRole="underwriter">
                  <Layout role="underwriter">
                    <UnderwriterPipeline />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/underwriter/applications/:id"
              element={
                <ProtectedRoute allowedRole="underwriter">
                  <Layout role="underwriter">
                    <UnderwriterApplicationDetails />
                  </Layout>
                </ProtectedRoute>
              }
            />

            {/* AI Deliberation Console */}
            <Route
              path="/underwriter/applications/:id/ai-deliberation"
              element={
                <ProtectedRoute allowedRole="underwriter">
                  <Layout role="underwriter">
                    <AIDeliberation />
                  </Layout>
                </ProtectedRoute>
              }
            />

            {/* Loan Decision */}
            <Route
              path="/underwriter/applications/:id/decision"
              element={
                <ProtectedRoute allowedRole="underwriter">
                  <Layout role="underwriter">
                    <LoanDecision />
                  </Layout>
                </ProtectedRoute>
              }
            />

            {/* Macro Stress Testing */}
            <Route
              path="/underwriter/stress-testing"
              element={
                <ProtectedRoute allowedRole="underwriter">
                  <Layout role="underwriter">
                    <MacroStressTesting />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/underwriter/stress-testing/:applicationId"
              element={
                <ProtectedRoute allowedRole="underwriter">
                  <Layout role="underwriter">
                    <MacroStressTesting />
                  </Layout>
                </ProtectedRoute>
              }
            />
            
            {/* Admin Users */}
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute allowedRole="admin">
                  <Layout role="admin">
                    <AdminUsers />
                  </Layout>
                </ProtectedRoute>
              }
            />

            {/* Default */}
            <Route path="/" element={<Navigate to="/login" replace />} />

            {/* Unknown routes */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  )
}

export default App