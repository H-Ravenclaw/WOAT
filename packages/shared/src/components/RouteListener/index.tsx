/**
 * 路由监听器组件
 * 用于监听路由变化并执行相关操作
 * 
 * 功能：
 * - 监听路由变化
 * - 页面浏览统计（PV）
 * - 自动滚动到顶部
 * - 动态更新页面标题
 * - 访问日志记录
 * - 用户行为追踪
 */

import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

export interface RouteListenerProps {
  /** 是否启用自动滚动到顶部 */
  scrollToTop?: boolean
  
  /** 是否启用页面浏览统计 */
  enablePV?: boolean
  
  /** 路由变化回调 */
  onChange?: (pathname: string, search: string) => void
  
  /** 是否启用开发日志 */
  debug?: boolean
  
  /** 页面标题前缀 */
  titlePrefix?: string
  
  /** 页面标题后缀 */
  titleSuffix?: string
  
  /** 路由到标题的映射 */
  routeTitles?: Record<string, string>
}

/**
 * 路由监听器组件
 * 
 * 使用示例：
 * ```tsx
 * <BrowserRouter>
 *   <RouteListener 
 *     scrollToTop 
 *     enablePV
 *     titlePrefix="系统名称"
 *     onChange={(path) => console.log('路由变化:', path)}
 *   />
 *   <App />
 * </BrowserRouter>
 * ```
 */
export const RouteListener: React.FC<RouteListenerProps> = ({
  scrollToTop = true,
  enablePV = true,
  onChange,
  debug = false,
  titlePrefix,
  titleSuffix,
  routeTitles = {}
}) => {
  const location = useLocation()
  const prevPathname = useRef<string>()
  const pageViewCount = useRef<number>(0)

  useEffect(() => {
    const { pathname, search, hash } = location
    const fullPath = pathname + search + hash

    // 检查路由是否真的变化了（避免重复触发）
    if (prevPathname.current === fullPath) {
      return
    }

    prevPathname.current = fullPath

    // ========================================
    // 1. 页面浏览统计
    // ========================================
    if (enablePV) {
      pageViewCount.current += 1
      
      if (debug) {
        console.log('📊 Page View:', {
          count: pageViewCount.current,
          path: fullPath,
          timestamp: new Date().toISOString()
        })
      }

      // 这里可以集成第三方统计工具
      // 例如：Google Analytics, 百度统计等
      trackPageView(pathname, search)
    }

    // ========================================
    // 2. 自动滚动到顶部
    // ========================================
    if (scrollToTop) {
      // 使用 smooth 滚动效果
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: 'smooth'
      })
    }

    // ========================================
    // 3. 更新页面标题
    // ========================================
    updatePageTitle(pathname, routeTitles, titlePrefix, titleSuffix)

    // ========================================
    // 4. 调用自定义回调
    // ========================================
    if (onChange) {
      onChange(pathname, search)
    }

    // ========================================
    // 5. 开发日志
    // ========================================
    if (debug) {
      console.log('🔄 Route Changed:', {
        pathname,
        search,
        hash,
        fullPath,
        timestamp: new Date().toISOString()
      })
    }

    // ========================================
    // 6. 用户行为追踪
    // ========================================
    trackUserBehavior({
      type: 'page_view',
      pathname,
      search,
      timestamp: Date.now()
    })

  }, [location, scrollToTop, enablePV, onChange, debug, titlePrefix, titleSuffix, routeTitles])

  // 不渲染任何内容
  return null
}

// ========================================
// 辅助函数
// ========================================

/**
 * 更新页面标题
 */
function updatePageTitle(
  pathname: string,
  routeTitles: Record<string, string>,
  prefix?: string,
  suffix?: string
) {
  // 从路由映射中获取标题
  let title = routeTitles[pathname] || getDefaultTitle(pathname)

  // 添加前缀和后缀
  if (prefix) {
    title = `${prefix} - ${title}`
  }
  if (suffix) {
    title = `${title} - ${suffix}`
  }

  // 更新文档标题
  if (title && document.title !== title) {
    document.title = title
  }
}

/**
 * 获取默认标题（从路径推断）
 */
function getDefaultTitle(pathname: string): string {
  // 移除开头的斜杠
  const path = pathname.replace(/^\//, '')
  
  if (!path) {
    return '首页'
  }

  // 将路径转换为标题
  // 例如：/user/profile -> 用户 / 个人资料
  const segments = path.split('/')
  const lastSegment = segments[segments.length - 1]
  
  // 转换为友好的标题
  return lastSegment
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

/**
 * 页面浏览统计
 * 可以集成第三方统计工具
 */
function trackPageView(pathname: string, search: string) {
  // Google Analytics 示例
  if (typeof window !== 'undefined' && (window as any).gtag) {
    (window as any).gtag('config', 'GA_MEASUREMENT_ID', {
      page_path: pathname + search,
    })
  }

  // 百度统计示例
  if (typeof window !== 'undefined' && (window as any)._hmt) {
    (window as any)._hmt.push(['_trackPageview', pathname + search])
  }

  // 自定义统计 API
  // sendToAnalytics({ type: 'pageview', path: pathname + search })
}

/**
 * 用户行为追踪
 * 记录用户访问路径，用于分析用户行为
 */
function trackUserBehavior(event: {
  type: string
  pathname: string
  search: string
  timestamp: number
}) {
  // 存储到 localStorage（可选）
  try {
    const key = 'user_navigation_history'
    const history = JSON.parse(localStorage.getItem(key) || '[]')
    
    // 只保留最近 50 条记录
    history.push(event)
    if (history.length > 50) {
      history.shift()
    }
    
    localStorage.setItem(key, JSON.stringify(history))
  } catch (error) {
    console.error('Failed to track user behavior:', error)
  }

  // 也可以发送到服务器
  // sendToServer('/api/analytics/track', event)
}

/**
 * 获取用户导航历史
 * 可用于分析和调试
 */
export function getUserNavigationHistory(): Array<{
  type: string
  pathname: string
  search: string
  timestamp: number
}> {
  try {
    const key = 'user_navigation_history'
    return JSON.parse(localStorage.getItem(key) || '[]')
  } catch {
    return []
  }
}

/**
 * 清除导航历史
 */
export function clearNavigationHistory(): void {
  try {
    localStorage.removeItem('user_navigation_history')
  } catch (error) {
    console.error('Failed to clear navigation history:', error)
  }
}

export default RouteListener

