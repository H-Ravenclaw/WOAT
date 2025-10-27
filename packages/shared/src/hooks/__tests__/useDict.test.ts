/**
 * useDict Hook 测试
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { useDict } from '../useDict'
import { dictService } from '../../services/dict'
import type { DictItem } from '../../types'

// Mock dictService
vi.mock('../../services/dict', () => ({
  dictService: {
    get: vi.fn(),
    getBatch: vi.fn(),
    refresh: vi.fn(),
  },
}))

describe('useDict', () => {
  // 测试数据
  const mockDictItems: DictItem[] = [
    {
      id: 1,
      type: 'sys_status',
      label: '正常',
      value: '1',
      sort: 1,
      status: 1,
      createTime: '2024-01-01',
    },
    {
      id: 2,
      type: 'sys_status',
      label: '禁用',
      value: '0',
      sort: 2,
      status: 1,
      createTime: '2024-01-01',
    },
  ]

  const mockUserRoles: DictItem[] = [
    {
      id: 3,
      type: 'user_roles',
      label: '管理员',
      value: 'admin',
      sort: 1,
      status: 1,
      color: 'red',
      createTime: '2024-01-01',
    },
    {
      id: 4,
      type: 'user_roles',
      label: '用户',
      value: 'user',
      sort: 2,
      status: 1,
      color: 'blue',
      createTime: '2024-01-01',
    },
  ]

  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('单个字典加载', () => {
    it('应该成功加载字典数据', async () => {
      vi.mocked(dictService.get).mockResolvedValue(mockDictItems)

      const { result } = renderHook(() => useDict('sys_status'))

      // 初始状态
      expect(result.current.loading).toBe(true)
      expect(result.current.items).toEqual([])

      // 等待加载完成
      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      // 验证结果
      expect(result.current.items).toEqual(mockDictItems)
      expect(result.current.options).toEqual([
        { label: '正常', value: '1' },
        { label: '禁用', value: '0' },
      ])
      expect(dictService.get).toHaveBeenCalledWith('sys_status')
    })

    it('应该将数据存储到 map 中', async () => {
      vi.mocked(dictService.get).mockResolvedValue(mockDictItems)

      const { result } = renderHook(() => useDict('sys_status'))

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      expect(result.current.map.get('sys_status')).toEqual(mockDictItems)
    })

    it('应该处理加载错误', async () => {
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
      vi.mocked(dictService.get).mockRejectedValue(new Error('加载失败'))

      const { result } = renderHook(() => useDict('sys_status'))

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      expect(result.current.items).toEqual([])
      expect(consoleErrorSpy).toHaveBeenCalled()
      
      consoleErrorSpy.mockRestore()
    })
  })

  describe('批量字典加载', () => {
    it('应该成功批量加载多个字典', async () => {
      const batchResult = new Map([
        ['sys_status', mockDictItems],
        ['user_roles', mockUserRoles],
      ])
      vi.mocked(dictService.getBatch).mockResolvedValue(batchResult)

      const { result } = renderHook(() => useDict(['sys_status', 'user_roles']))

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      // 验证 map 包含所有字典
      expect(result.current.map.get('sys_status')).toEqual(mockDictItems)
      expect(result.current.map.get('user_roles')).toEqual(mockUserRoles)

      // items 和 options 应该是第一个字典的数据
      expect(result.current.items).toEqual(mockDictItems)
      expect(result.current.options).toEqual([
        { label: '正常', value: '1' },
        { label: '禁用', value: '0' },
      ])

      expect(dictService.getBatch).toHaveBeenCalledWith(['sys_status', 'user_roles'])
    })

    it('应该处理空数组', async () => {
      const batchResult = new Map()
      vi.mocked(dictService.getBatch).mockResolvedValue(batchResult)

      const { result } = renderHook(() => useDict([]))

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      expect(result.current.items).toEqual([])
      expect(result.current.options).toEqual([])
    })
  })

  describe('getLabel 方法', () => {
    it('应该根据 value 获取 label', async () => {
      vi.mocked(dictService.get).mockResolvedValue(mockDictItems)

      const { result } = renderHook(() => useDict('sys_status'))

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      expect(result.current.getLabel('1')).toBe('正常')
      expect(result.current.getLabel('0')).toBe('禁用')
    })

    it('应该处理不存在的 value', async () => {
      vi.mocked(dictService.get).mockResolvedValue(mockDictItems)

      const { result } = renderHook(() => useDict('sys_status'))

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      expect(result.current.getLabel('999')).toBe('999')
    })

    it('应该从指定的字典类型获取 label', async () => {
      const batchResult = new Map([
        ['sys_status', mockDictItems],
        ['user_roles', mockUserRoles],
      ])
      vi.mocked(dictService.getBatch).mockResolvedValue(batchResult)

      const { result } = renderHook(() => useDict(['sys_status', 'user_roles']))

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      expect(result.current.getLabel('admin', 'user_roles')).toBe('管理员')
      expect(result.current.getLabel('1', 'sys_status')).toBe('正常')
    })

    it('应该处理数字类型的 value', async () => {
      vi.mocked(dictService.get).mockResolvedValue(mockDictItems)

      const { result } = renderHook(() => useDict('sys_status'))

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      expect(result.current.getLabel(1)).toBe('正常')
      expect(result.current.getLabel(0)).toBe('禁用')
    })
  })

  describe('getColor 方法', () => {
    it('应该根据 value 获取 color', async () => {
      vi.mocked(dictService.get).mockResolvedValue(mockUserRoles)

      const { result } = renderHook(() => useDict('user_roles'))

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      expect(result.current.getColor('admin')).toBe('red')
      expect(result.current.getColor('user')).toBe('blue')
    })

    it('应该在没有 color 时返回 undefined', async () => {
      vi.mocked(dictService.get).mockResolvedValue(mockDictItems)

      const { result } = renderHook(() => useDict('sys_status'))

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      expect(result.current.getColor('1')).toBeUndefined()
    })

    it('应该从指定的字典类型获取 color', async () => {
      const batchResult = new Map([
        ['sys_status', mockDictItems],
        ['user_roles', mockUserRoles],
      ])
      vi.mocked(dictService.getBatch).mockResolvedValue(batchResult)

      const { result } = renderHook(() => useDict(['sys_status', 'user_roles']))

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      expect(result.current.getColor('admin', 'user_roles')).toBe('red')
      expect(result.current.getColor('user', 'user_roles')).toBe('blue')
    })
  })

  describe('refresh 方法', () => {
    it('应该刷新单个字典', async () => {
      vi.mocked(dictService.get).mockResolvedValue(mockDictItems)
      vi.mocked(dictService.refresh).mockResolvedValue(undefined)

      const { result } = renderHook(() => useDict('sys_status'))

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      await result.current.refresh()

      expect(dictService.refresh).toHaveBeenCalledWith('sys_status')
    })

    it('应该刷新多个字典', async () => {
      const batchResult = new Map([
        ['sys_status', mockDictItems],
        ['user_roles', mockUserRoles],
      ])
      vi.mocked(dictService.getBatch).mockResolvedValue(batchResult)
      vi.mocked(dictService.refresh).mockResolvedValue(undefined)

      const { result } = renderHook(() => useDict(['sys_status', 'user_roles']))

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      await result.current.refresh()

      expect(dictService.refresh).toHaveBeenCalledWith('sys_status')
      expect(dictService.refresh).toHaveBeenCalledWith('user_roles')
    })
  })

  describe('immediate 参数', () => {
    it('应该在 immediate=false 时不自动加载', () => {
      const { result } = renderHook(() => useDict('sys_status', false))

      expect(result.current.loading).toBe(false)
      expect(result.current.items).toEqual([])
      expect(dictService.get).not.toHaveBeenCalled()
    })

    it('应该在 type 为空时不加载', () => {
      const { result } = renderHook(() => useDict('', true))

      expect(result.current.loading).toBe(false)
      expect(dictService.get).not.toHaveBeenCalled()
    })
  })

  describe('响应式更新', () => {
    it('应该在 type 变化时重新加载', async () => {
      vi.mocked(dictService.get)
        .mockResolvedValueOnce(mockDictItems)
        .mockResolvedValueOnce(mockUserRoles)

      const { result, rerender } = renderHook(
        ({ type }) => useDict(type),
        { initialProps: { type: 'sys_status' } }
      )

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      expect(result.current.items).toEqual(mockDictItems)

      // 改变 type
      rerender({ type: 'user_roles' })

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      expect(result.current.items).toEqual(mockUserRoles)
      expect(dictService.get).toHaveBeenCalledTimes(2)
    })
  })
})

