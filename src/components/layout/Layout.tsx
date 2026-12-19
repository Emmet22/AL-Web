import { useState } from 'react'
import { NavLink } from 'react-router'

import Sidebar from './Sidebar'
import UserMenu from './UserMenu'
import Footer from './Footer'
import ThemeToggle from '../common/ThemeToggle'

interface LayoutProps {
  role: 'broker' | 'underwriter' | 'admin'
  children: React.ReactNode
}

function Layout({ role, children }: LayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen bg-al-page text-gray-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      {/* Desktop navigation */}
      <header className="hidden h-16 items-center border-b border-al-border bg-white px-6 transition-colors md:flex lg:px-8 dark:border-slate-800 dark:bg-slate-900">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-gray-900 dark:bg-al-navy">
            <span className="text-sm font-bold text-white">AL</span>
          </div>

          <div>
            <p className="text-sm font-semibold text-gray-900 dark:text-slate-100">
              Agentic Lender
            </p>
            <p className="text-xs text-al-muted dark:text-slate-400">AL-Web</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="ml-8 flex h-full items-center gap-1">
          {role === 'broker' ? (
            <>
              <DesktopNavLink to="/broker/dashboard">Dashboard</DesktopNavLink>
              <DesktopNavLink to="/broker/applications">
                Applications
              </DesktopNavLink>
            </>
          ) : role === 'underwriter' ? (
            <>
              <DesktopNavLink to="/underwriter/dashboard">
                Dashboard
              </DesktopNavLink>
              <DesktopNavLink to="/underwriter/pipeline">
                Origination Pipeline
              </DesktopNavLink>
              <DesktopNavLink to="/underwriter/stress-testing">
                Stress Testing
              </DesktopNavLink>
            </>
          ) : (
            <>
              <DesktopNavLink to="/admin/users">Dashboard</DesktopNavLink>
            </>
          )}
        </nav>

        {/* Actions */}
        <div className="ml-auto flex items-center gap-3">
          <ThemeToggle />
          <UserMenu />
        </div>
      </header>

      {/* Mobile header */}
      <header className="flex h-16 items-center justify-between border-b border-al-border bg-white px-4 transition-colors md:hidden dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsSidebarOpen(true)}
            className="rounded-md p-2 text-gray-700 hover:bg-al-soft dark:text-slate-200 dark:hover:bg-slate-800"
            aria-label="Open navigation"
          >
            ☰
          </button>

          <div>
            <p className="text-sm font-semibold text-gray-900 dark:text-slate-100">
              Agentic Lender
            </p>
            <p className="text-xs text-al-muted dark:text-slate-400">AL-Web</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <UserMenu />
        </div>
      </header>

      {/* Mobile navigation */}
      <Sidebar
        role={role}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Page content */}
      <div className="flex min-h-[calc(100vh-4rem)] flex-col">
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
        <Footer />
      </div>
    </div>
  )
}

interface DesktopNavLinkProps {
  to: string
  children: React.ReactNode
}

function DesktopNavLink({ to, children }: DesktopNavLinkProps) {
  return (
    <NavLink
      to={to}
      end
      className={({ isActive }) =>
        `rounded-md px-4 py-2 text-sm font-medium transition-colors ${
          isActive
            ? 'bg-al-navy-light text-al-navy dark:bg-slate-800 dark:text-sky-300'
            : 'text-al-muted hover:bg-al-soft hover:text-gray-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
        }`
      }
    >
      {children}
    </NavLink>
  )
}

export default Layout