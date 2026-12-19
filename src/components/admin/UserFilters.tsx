import type { ManagedUserRole } from '../../types/admin'

interface UserFiltersProps {
  searchTerm: string
  roleFilter: ManagedUserRole | 'all'
  totalCount: number
  filteredCount: number
  onSearchChange: (value: string) => void
  onRoleChange: (value: ManagedUserRole | 'all') => void
  onClear: () => void
}

const roleOptions: Array<{ value: ManagedUserRole | 'all'; label: string }> = [
  { value: 'all', label: 'All roles' },
  { value: 'borrower', label: 'Borrower' },
  { value: 'broker', label: 'Broker' },
  { value: 'underwriter', label: 'Underwriter' },
  { value: 'admin', label: 'Admin' },
]

export default function UserFilters({
  searchTerm,
  roleFilter,
  totalCount,
  filteredCount,
  onSearchChange,
  onRoleChange,
  onClear,
}: UserFiltersProps) {
  return (
    <div className="rounded-lg border border-al-border bg-white p-4 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="flex-1">
          <label
            htmlFor="admin-user-search"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Search
          </label>

          <input
            id="admin-user-search"
            type="text"
            value={searchTerm}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search by name, email, or role..."
            className="w-full rounded-md border border-al-border px-3 py-2 text-sm outline-none placeholder:text-al-muted focus:border-al-navy focus:ring-1 focus:ring-al-navy"
          />
        </div>

        <div className="sm:w-48">
          <label
            htmlFor="admin-role-filter"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            User Role
          </label>

          <select
            id="admin-role-filter"
            value={roleFilter}
            onChange={(event) =>
              onRoleChange(event.target.value as ManagedUserRole | 'all')
            }
            className="w-full rounded-md border border-al-border bg-white px-3 py-2 text-sm text-gray-700 outline-none focus:border-al-navy focus:ring-1 focus:ring-al-navy"
          >
            {roleOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-al-muted">
          Showing {filteredCount} of {totalCount} accounts
        </p>

        {(searchTerm || roleFilter !== 'all') && (
          <button
            type="button"
            onClick={onClear}
            className="text-sm font-medium text-al-navy hover:underline"
          >
            Clear filters
          </button>
        )}
      </div>
    </div>
  )
}