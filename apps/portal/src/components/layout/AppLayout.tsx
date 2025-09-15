import React from 'react'
import { Outlet } from 'react-router-dom'

interface AppLayoutProps {
  children?: React.ReactNode
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <div>
      {/* Portal layout wrapper - minimal for now */}
      {children || <Outlet />}
    </div>
  )
}
