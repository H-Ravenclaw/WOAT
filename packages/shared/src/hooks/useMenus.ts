/**
 * 菜单管理 Hook
 * 参考 demo 项目的菜单状态管理逻辑
 */

import { useState, useEffect, useMemo } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { authApi } from '../services/api/modules/auth'
import { resolveMenuMaps, resolveBreadcrumbRoutes, convertMenusToMenuItems } from '../services/menuService'
import type { Menu } from '../types'

interface UseMenusOptions {
  autoFetch?: boolean
  onMenusLoaded?: (menus: Menu[]) => void
}

interface MenuState {
  menus: Menu[]
  urlMenuMap: Record<string, Menu>
  idMenuMap: Record<string | number, Menu>
  loading: boolean
  error: string | null
}

export function useMenus(options: UseMenusOptions = {}) {
  const { autoFetch = true, onMenusLoaded } = options
  const navigate = useNavigate()
  const location = useLocation()

  const [state, setState] = useState<MenuState>({
    menus: [],
    urlMenuMap: {},
    idMenuMap: {},
    loading: false,
    error: null
  })

  // 获取菜单数据
  const fetchMenus = async () => {
    setState(prev => ({ ...prev, loading: true, error: null }))

    try {
      const menus = await authApi.getMenus()
      const { urlMenuMap, idMenuMap } = resolveMenuMaps(menus)

      setState({
        menus,
        urlMenuMap,
        idMenuMap,
        loading: false,
        error: null
      })

      onMenusLoaded?.(menus)
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '获取菜单失败'
      setState(prev => ({
        ...prev,
        loading: false,
        error: errorMessage
      }))
      console.error('获取菜单失败:', error)
    }
  }

  // 获取面包屑
  const breadcrumbRoutes = useMemo(() => {
    if (!state.menus.length) return []

    const currentMenu = state.urlMenuMap[location.pathname]
    if (!currentMenu) return [{ url: '/', name: '首页', index: 0 }]

    const results: Menu[] = []
    resolveBreadcrumbRoutes(currentMenu, state.idMenuMap, results, 0)
    results.push({ id: 'home', name: '首页', url: '/', pid: '', type: 'menu', status: 'enabled' })

    return results.reverse()
  }, [location.pathname, state.menus, state.urlMenuMap, state.idMenuMap])

  // 获取当前激活菜单
  const activeMenu = useMemo(() => {
    return state.urlMenuMap[location.pathname] || null
  }, [location.pathname, state.urlMenuMap])

  // 获取菜单项（用于渲染）
  const menuItems = useMemo(() => {
    if (!state.menus.length) return []
    return convertMenusToMenuItems(state.menus)
  }, [state.menus])

  // 处理菜单点击
  const handleMenuClick = ({ key }: { key: string }) => {
    // 先尝试通过 URL 查找菜单
    let menu = state.urlMenuMap[key]

    // 如果没找到，再通过 ID 查找
    if (!menu) {
      menu = state.idMenuMap[key]
    }

    if (menu) {
      // 如果有子菜单，只展开/收起，不导航
      if (menu.children && menu.children.length > 0) {
        return
      }

      // 如果有URL，导航到对应页面
      if (menu.url) {
        navigate(menu.url)
      }
    }
  }

  // 自动获取菜单
  useEffect(() => {
    if (autoFetch) {
      fetchMenus()
    }
  }, [autoFetch])

  return {
    // 状态
    ...state,

    // 计算属性
    breadcrumbRoutes,
    activeMenu,
    menuItems,

    // 方法
    fetchMenus,
    handleMenuClick,

    // 工具方法
    getMenuById: (id: string | number) => state.idMenuMap[id],
    getMenuByUrl: (url: string) => state.urlMenuMap[url],
    hasPermission: (permission?: string) => !permission || true, // 这里可以实现权限检查逻辑
  }
}
