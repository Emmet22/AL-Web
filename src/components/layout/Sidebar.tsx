import { NavLink } from 'react-router'

interface SidebarProps {
  role: 'broker' | 'underwriter' | 'admin'
  isOpen: boolean
  onClose: () => void
}

function Sidebar({ role, isOpen, onClose }: SidebarProps) {
  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Mobile drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 transform bg-white shadow-xl transition-transform duration-200 md:hidden dark:border-r dark:border-slate-800 dark:bg-slate-900 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-al-border px-6 dark:border-slate-800">
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-slate-100">
              AL
            </h1>
            <p className="text-xs text-al-muted dark:text-slate-400">
              Agentic Lender
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-2 text-al-muted hover:bg-al-soft hover:text-gray-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            aria-label="Close navigation"
          >
            ✕
          </button>
        </div>

        <nav className="p-4">
        {role === 'broker' ? (
          <div className="space-y-1">
            <MobileNavLink to="/broker/dashboard" onClick={onClose}>
              Dashboard
            </MobileNavLink>
            <MobileNavLink to="/broker/applications" onClick={onClose}>
              Applications
            </MobileNavLink>
          </div>
        ) : role === 'admin' ? (
          <div className="space-y-1">
            <MobileNavLink to="/admin/users" onClick={onClose}>
              Dashboard
            </MobileNavLink>
          </div>
        ) : (
          <div className="space-y-1">
            <MobileNavLink to="/underwriter/dashboard" onClick={onClose}>
              Dashboard
            </MobileNavLink>
            <MobileNavLink to="/underwriter/pipeline" onClick={onClose}>
              Origination Pipeline
            </MobileNavLink>
            <MobileNavLink to="/underwriter/stress-testing" onClick={onClose}>
              Stress Testing
            </MobileNavLink>
          </div>
        )}
      </nav>
      </aside>
    </>
  )
}

interface MobileNavLinkProps {
  to: string
  onClick: () => void
  children: React.ReactNode
}

function MobileNavLink({ to, onClick, children }: MobileNavLinkProps) {
  return (
    <NavLink
      to={to}
      end
      onClick={onClick}
      className={({ isActive }) =>
        `block rounded-md px-4 py-3 text-sm font-medium transition-colors ${
          isActive
            ? 'bg-al-navy-light text-al-navy dark:bg-slate-800 dark:text-sky-300'
            : 'text-gray-700 hover:bg-al-soft hover:text-gray-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100'
        }`
      }
    >
      {children}
    </NavLink>
  )
}

export default Sidebar