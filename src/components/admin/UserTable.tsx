import type { ManagedUser, ManagedUserRole } from '../../types/admin'

interface UserTableProps {
  users: ManagedUser[]
  currentUserId?: string
  updatingUid: string | null
  onToggleStatus: (user: ManagedUser) => void
}

const roleBadgeStyles: Record<ManagedUserRole, string> = {
  borrower: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
  broker: 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300',
  underwriter:
    'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
  admin: 'bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-100',
}

export default function UserTable({
  users,
  currentUserId,
  updatingUid,
  onToggleStatus,
}: UserTableProps) {
  if (users.length === 0) {
    return (
      <div className="rounded-lg border border-al-border bg-white py-12 text-center">
        <p className="text-sm text-al-muted">
          No user accounts match the current filters.
        </p>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-lg border border-al-border bg-white">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-al-border bg-gray-50 text-gray-500">
              <th className="px-6 py-3 font-medium">User</th>
              <th className="px-6 py-3 font-medium">Role</th>
              <th className="px-6 py-3 font-medium">Status</th>
              <th className="px-6 py-3 font-medium">Last Sign-In</th>
              <th className="px-6 py-3 text-right font-medium">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {users.map((user) => {
            const isSelf = currentUserId === user.uid
            const isAdminAccount = user.role === 'admin'
            const isProtected = isSelf || isAdminAccount
            const isBusy = updatingUid === user.uid

              return (
                <tr key={user.uid}>
                  <td className="px-6 py-4">
                    <p className="font-medium text-gray-900">{user.name}</p>
                    <p className="text-xs text-al-muted">{user.email}</p>
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize ${roleBadgeStyles[user.role]}`}
                    >
                      {user.role}
                    </span>
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                        user.disabled
                          ? 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300'
                          : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                      }`}
                    >
                      {user.disabled ? 'Deactivated' : 'Active'}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-al-muted">
                    {user.lastSignInAt
                      ? new Date(user.lastSignInAt).toLocaleDateString()
                      : 'Never'}
                  </td>

                  <td className="px-6 py-4 text-right">
                   <button
                    type="button"
                    disabled={isProtected || isBusy}
                    onClick={() => onToggleStatus(user)}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                        user.disabled
                        ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                        : 'border border-red-300 text-red-700 hover:bg-red-50 dark:border-red-800 dark:text-red-300 dark:hover:bg-red-950/60'
                    }`}
                    >
                    {isSelf
                        ? 'Current Admin'
                        : isAdminAccount
                        ? 'Protected'
                        : isBusy
                            ? 'Updating...'
                            : user.disabled
                            ? 'Activate'
                            : 'Deactivate'}
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}