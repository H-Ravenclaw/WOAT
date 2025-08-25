import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import httpClient, { cancelGroup } from '../core/http'

// 最小监听器：在路由切换时取消上一页面的分组请求
export function RouteListener() {
  const { pathname } = useLocation()
  const prevPathRef = useRef<string | null>(null)

  useEffect(() => {
    if (prevPathRef.current && prevPathRef.current !== pathname) {
      cancelGroup(prevPathRef.current)
    }
    prevPathRef.current = pathname
  }, [pathname])

  return null
}

export default RouteListener
