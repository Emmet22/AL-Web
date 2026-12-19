import { useCallback, useEffect, useMemo, useState } from 'react'

import {
  fetchAdminUsers,
  setUserDisabledStatus,
} from '../services/adminService'
import type { ManagedUser, ManagedUserRole } from '../types/admin'

export function useAdminUsers() {
  const [users, setUsers] = useState<ManagedUser[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [updatingUid, setUpdatingUid] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [roleFilter, setRoleFilter] = useState<ManagedUserRole | 'all'>('all')

  const loadUsers = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const data = await fetchAdminUsers()
      setUsers(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load users.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadUsers()
  }, [loadUsers])

  const filteredUsers = useMemo(() => {
    const search = searchTerm.toLowerCase().trim()

    return users.filter((u) => {
      const matchesRole = roleFilter === 'all' || u.role === roleFilter
      const matchesSearch =
        !search ||
        u.name.toLowerCase().includes(search) ||
        u.email.toLowerCase().includes(search) ||
        u.role.toLowerCase().includes(search)

      return matchesRole && matchesSearch
    })
  }, [users, roleFilter, searchTerm])

  const stats = useMemo(() => {
    const active = users.filter((u) => !u.disabled).length
    const disabled = users.filter((u) => u.disabled).length
    return {
      total: users.length,
      active,
      disabled,
    }
  }, [users])

  async function toggleUserStatus(user: ManagedUser) {
    setUpdatingUid(user.uid)
    setError(null)

    try {
      const updated = await setUserDisabledStatus(user.uid, !user.disabled)
      setUsers((prev) =>
        prev.map((item) => (item.uid === updated.uid ? updated : item)),
      )
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to update user status.',
      )
    } finally {
      setUpdatingUid(null)
    }
  }

  function clearFilters() {
    setSearchTerm('')
    setRoleFilter('all')
  }

  return {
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
    refresh: loadUsers,
  }
}