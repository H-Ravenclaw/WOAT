/**
 * PermissionGate 组件测试
 */

import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import {
  PermissionGate,
  setGlobalPermissionChecker,
  resetGlobalPermissionChecker,
  usePermissionGate,
  withPermission,
} from '../index'

describe('PermissionGate', () => {
  beforeEach(() => {
    // 每个测试前重置
    resetGlobalPermissionChecker()
  })

  describe('基础功能', () => {
    it('应该在有权限时显示子组件', () => {
      setGlobalPermissionChecker(() => true)

      render(
        <PermissionGate permission="user:view">
          <div>受保护的内容</div>
        </PermissionGate>
      )

      expect(screen.getByText('受保护的内容')).toBeInTheDocument()
    })

    it('应该在无权限时隐藏子组件', () => {
      setGlobalPermissionChecker(() => false)

      render(
        <PermissionGate permission="user:view">
          <div>受保护的内容</div>
        </PermissionGate>
      )

      expect(screen.queryByText('受保护的内容')).not.toBeInTheDocument()
    })

    it('应该在无权限时显示 fallback', () => {
      setGlobalPermissionChecker(() => false)

      render(
        <PermissionGate 
          permission="user:view"
          fallback={<div>无权限</div>}
        >
          <div>受保护的内容</div>
        </PermissionGate>
      )

      expect(screen.queryByText('受保护的内容')).not.toBeInTheDocument()
      expect(screen.getByText('无权限')).toBeInTheDocument()
    })
  })

  describe('多权限检查', () => {
    it('应该支持任一权限模式 (mode="any")', () => {
      setGlobalPermissionChecker((perm) => perm === 'user:edit')

      render(
        <PermissionGate 
          permission={['user:view', 'user:edit']}
          mode="any"
        >
          <div>内容</div>
        </PermissionGate>
      )

      expect(screen.getByText('内容')).toBeInTheDocument()
    })

    it('应该支持全部权限模式 (mode="all")', () => {
      setGlobalPermissionChecker((perm) => perm === 'user:edit')

      render(
        <PermissionGate 
          permission={['user:view', 'user:edit']}
          mode="all"
        >
          <div>内容</div>
        </PermissionGate>
      )

      // 只有 user:edit，缺少 user:view
      expect(screen.queryByText('内容')).not.toBeInTheDocument()
    })

    it('应该在 mode="all" 且所有权限都满足时显示', () => {
      const permissions = new Set(['user:view', 'user:edit'])
      setGlobalPermissionChecker((perm) => permissions.has(perm as string))

      render(
        <PermissionGate 
          permission={['user:view', 'user:edit']}
          mode="all"
        >
          <div>内容</div>
        </PermissionGate>
      )

      expect(screen.getByText('内容')).toBeInTheDocument()
    })
  })

  describe('自定义检查器', () => {
    it('应该支持自定义权限检查器', () => {
      const customChecker = (perm: string | string[]) => {
        return perm === 'custom:permission'
      }

      render(
        <PermissionGate 
          permission="custom:permission"
          checker={customChecker}
        >
          <div>自定义权限内容</div>
        </PermissionGate>
      )

      expect(screen.getByText('自定义权限内容')).toBeInTheDocument()
    })

    it('自定义检查器应该优先于全局检查器', () => {
      setGlobalPermissionChecker(() => false)

      const customChecker = () => true

      render(
        <PermissionGate 
          permission="any:permission"
          checker={customChecker}
        >
          <div>内容</div>
        </PermissionGate>
      )

      expect(screen.getByText('内容')).toBeInTheDocument()
    })
  })

  describe('禁用模式', () => {
    it('应该在 disabled=true 时始终显示内容', () => {
      setGlobalPermissionChecker(() => false)

      render(
        <PermissionGate 
          permission="user:view"
          disabled={true}
        >
          <div>内容</div>
        </PermissionGate>
      )

      expect(screen.getByText('内容')).toBeInTheDocument()
    })
  })

  describe('边缘情况', () => {
    it('应该在未指定权限时显示内容', () => {
      render(
        <PermissionGate permission="">
          <div>内容</div>
        </PermissionGate>
      )

      expect(screen.getByText('内容')).toBeInTheDocument()
    })

    it('应该处理空权限数组', () => {
      render(
        <PermissionGate permission={[]}>
          <div>内容</div>
        </PermissionGate>
      )

      expect(screen.getByText('内容')).toBeInTheDocument()
    })
  })

  describe('usePermissionGate Hook', () => {
    it('应该返回正确的权限状态', () => {
      setGlobalPermissionChecker((perm) => perm === 'user:view')

      function TestComponent() {
        const hasPermission = usePermissionGate('user:view')
        return <div>{hasPermission ? '有权限' : '无权限'}</div>
      }

      render(<TestComponent />)
      expect(screen.getByText('有权限')).toBeInTheDocument()
    })

    it('应该支持多权限检查', () => {
      const permissions = new Set(['user:view', 'user:edit'])
      setGlobalPermissionChecker((perm) => permissions.has(perm as string))

      function TestComponent() {
        const hasAnyPermission = usePermissionGate(['user:view', 'user:delete'], 'any')
        const hasAllPermissions = usePermissionGate(['user:view', 'user:edit'], 'all')
        
        return (
          <div>
            <div>{hasAnyPermission ? '有任一权限' : '无任一权限'}</div>
            <div>{hasAllPermissions ? '有全部权限' : '无全部权限'}</div>
          </div>
        )
      }

      render(<TestComponent />)
      expect(screen.getByText('有任一权限')).toBeInTheDocument()
      expect(screen.getByText('有全部权限')).toBeInTheDocument()
    })
  })

  describe('withPermission HOC', () => {
    it('应该包装组件并添加权限控制', () => {
      setGlobalPermissionChecker(() => true)

      const Button = (props: { children: React.ReactNode }) => (
        <button>{props.children}</button>
      )

      const ProtectedButton = withPermission(Button, 'user:create')

      render(<ProtectedButton>创建用户</ProtectedButton>)
      expect(screen.getByText('创建用户')).toBeInTheDocument()
    })

    it('应该在无权限时隐藏组件', () => {
      setGlobalPermissionChecker(() => false)

      const Button = (props: { children: React.ReactNode }) => (
        <button>{props.children}</button>
      )

      const ProtectedButton = withPermission(
        Button,
        'user:create',
        <div>无权限</div>
      )

      render(<ProtectedButton>创建用户</ProtectedButton>)
      expect(screen.queryByText('创建用户')).not.toBeInTheDocument()
      expect(screen.getByText('无权限')).toBeInTheDocument()
    })
  })
})

