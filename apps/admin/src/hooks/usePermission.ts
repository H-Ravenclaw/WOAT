import { useMemo } from 'react'
import { useAuthStore } from '@/stores/authStore'

/**
 * Minimal permission hook
 * - can: check single permission
 * - hasAny: anyOf permissions
 * - hasAll: allOf permissions
 */
export function usePermission() {
  const rawPermissions = useAuthStore((s) => s.permissions as unknown)

  const permissions = useMemo<string[]>(() => {
    const p = rawPermissions as any
    if (!p) return []
    if (Array.isArray(p)) return p as string[]
    if (p instanceof Set) return Array.from(p) as string[]
    if (typeof p === 'string') return [p]
    return []
  }, [rawPermissions])

  const set = useMemo(() => new Set(permissions), [permissions])

  const can = (p?: string) => (p ? set.has(p) : true)

  const hasAny = (list?: string[]) => {
    if (!list || list.length === 0) return true
    return list.some((p) => set.has(p))
  }

  const hasAll = (list?: string[]) => {
    if (!list || list.length === 0) return true
    return list.every((p) => set.has(p))
  }

  return { permissions, can, hasAny, hasAll }
}
