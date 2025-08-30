import React from 'react'
import { Outlet } from 'react-router-dom'

export function AppLayout() {
  return (
    <div>
      {/* Portal layout wrapper - minimal for now */}
      <Outlet />
    </div>
  )
}
