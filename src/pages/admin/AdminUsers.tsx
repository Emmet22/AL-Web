import { useAuth } from '../../context/AuthContext'
import { useAdminUsers } from '../../hooks/useAdminUsers'

import AdminSummaryCards from '../../components/admin/AdminSummaryCards'
import UserFilters from '../../components/admin/UserFilters'
import UserTable from '../../components/admin/UserTable'

export default function AdminUsers() {
  const { user } = useAuth()
  const {
    users,
    filteredUsers,
    stats,
    loading,
    error,
    updatingUid,
    searchTerm,
    roleFilter,
    setSearchTerm,
    setRoleFilter,
    clearFilters,
    toggleUserStatus,
    refresh,
  } = useAdminUsers()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            User Management
          </h1>
          <p className="mt-1 text-sm text-al-muted">
            View accounts by role and activate or deactivate user access.
          </p>
        </div>

        <button
          type="button"
          onClick={refresh}
          disabled={loading}
          className="rounded-md border border-al-border bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {/* Summary */}
      <AdminSummaryCards
        total={stats.total}
        active={stats.active}
        disabled={stats.disabled}
      />

      {/* Filters */}
      <UserFilters
        searchTerm={searchTerm}
        roleFilter={roleFilter}
        totalCount={users.length}
        filteredCount={filteredUsers.length}
        onSearchChange={setSearchTerm}
        onRoleChange={setRoleFilter}
        onClear={clearFilters}
      />

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-800/60 dark:bg-red-950/60 dark:text-red-300"
        >
          {error}
        </div>
      )}

      {/* Table */}
      {loading ? (
        <div className="rounded-lg border border-al-border bg-white py-12 text-center">
          <p className="text-sm text-al-muted">Loading user accounts...</p>
        </div>
      ) : (
        <UserTable
          users={filteredUsers}
          currentUserId={user?.id}
          updatingUid={updatingUid}
          onToggleStatus={toggleUserStatus}
        />
      )}
    </div>
  )
}