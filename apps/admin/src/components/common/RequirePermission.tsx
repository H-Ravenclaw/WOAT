import React from 'react'
import { usePermission } from '@/hooks/usePermission'

interface Props {
  anyOf?: string[]
  allOf?: string[]
  fallback?: React.ReactNode
  children: React.ReactNode
}

export const RequirePermission: React.FC<Props> = ({ anyOf, allOf, fallback = null, children }) => {
  const { hasAny, hasAll } = usePermission()
  const allowed = hasAny(anyOf) && hasAll(allOf)
  if (!allowed) return <>{fallback}</>
  return <>{children}</>
}

export default RequirePermission
