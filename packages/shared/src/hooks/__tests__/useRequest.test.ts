/**
 * useRequest Hook 测试
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, waitFor, act } from '@testing-library/react'
import { useRequest } from '../useRequest'

describe('useRequest', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.useRealTimers()
  })

  describe('基础功能', () => {
    it('应该自动执行请求', async () => {
      const mockService = vi.fn().mockResolvedValue('success')

      const { result } = renderHook(() =>
        useRequest(mockService)
      )

      // 初始状态
      expect(result.current.loading).toBe(false)
      expect(result.current.data).toBeNull()

      // 等待自动执行
      await act(async () => {
        await vi.runAllTimersAsync()
      })

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      expect(result.current.data).toBe('success')
      expect(mockService).toHaveBeenCalledTimes(1)
    })

    it('应该在 manual=true 时不自动执行', () => {
      const mockService = vi.fn().mockResolvedValue('success')

      const { result } = renderHook(() =>
        useRequest(mockService, { manual: true })
      )

      expect(result.current.loading).toBe(false)
      expect(mockService).not.toHaveBeenCalled()
    })

    it('应该通过 run 手动触发请求', async () => {
      const mockService = vi.fn().mockResolvedValue('manual result')

      const { result } = renderHook(() =>
        useRequest(mockService, { manual: true })
      )

      act(() => {
        result.current.run()
      })

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      expect(result.current.data).toBe('manual result')
      expect(mockService).toHaveBeenCalledTimes(1)
    })

    it('应该支持传递参数', async () => {
      const mockService = vi.fn().mockImplementation((a, b) => 
        Promise.resolve(a + b)
      )

      const { result } = renderHook(() =>
        useRequest(mockService, { manual: true })
      )

      act(() => {
        result.current.run(10, 20)
      })

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      expect(result.current.data).toBe(30)
      expect(mockService).toHaveBeenCalledWith(10, 20)
    })
  })

  describe('错误处理', () => {
    it('应该捕获并设置错误', async () => {
      const mockError = new Error('Request failed')
      const mockService = vi.fn().mockRejectedValue(mockError)

      const { result } = renderHook(() =>
        useRequest(mockService, { manual: true })
      )

      act(() => {
        result.current.run()
      })

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      expect(result.current.error).toEqual(mockError)
      expect(result.current.data).toBeNull()
    })

    it('应该调用 onError 回调', async () => {
      const mockError = new Error('Request failed')
      const mockService = vi.fn().mockRejectedValue(mockError)
      const onError = vi.fn()

      const { result } = renderHook(() =>
        useRequest(mockService, { manual: true, onError })
      )

      act(() => {
        result.current.run()
      })

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      expect(onError).toHaveBeenCalledWith(mockError)
    })
  })

  describe('回调函数', () => {
    it('应该调用 onSuccess 回调', async () => {
      const mockService = vi.fn().mockResolvedValue('success')
      const onSuccess = vi.fn()

      const { result } = renderHook(() =>
        useRequest(mockService, { manual: true, onSuccess })
      )

      act(() => {
        result.current.run()
      })

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      expect(onSuccess).toHaveBeenCalledWith('success')
    })

    it('应该调用 onFinally 回调', async () => {
      const mockService = vi.fn().mockResolvedValue('success')
      const onFinally = vi.fn()

      const { result } = renderHook(() =>
        useRequest(mockService, { manual: true, onFinally })
      )

      act(() => {
        result.current.run()
      })

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      expect(onFinally).toHaveBeenCalledTimes(1)
    })

    it('应该在错误时也调用 onFinally', async () => {
      const mockService = vi.fn().mockRejectedValue(new Error('error'))
      const onFinally = vi.fn()

      const { result } = renderHook(() =>
        useRequest(mockService, { manual: true, onFinally })
      )

      act(() => {
        result.current.run()
      })

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      expect(onFinally).toHaveBeenCalledTimes(1)
    })
  })

  describe('缓存功能', () => {
    it('应该从缓存返回数据', async () => {
      const mockService = vi.fn().mockResolvedValue('cached data')

      const { result } = renderHook(() =>
        useRequest(mockService, {
          manual: true,
          cacheKey: 'test-cache',
          cacheTime: 5000,
        })
      )

      // 第一次请求
      act(() => {
        result.current.run()
      })

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      expect(mockService).toHaveBeenCalledTimes(1)

      // 第二次请求应该使用缓存
      act(() => {
        result.current.run()
      })

      expect(mockService).toHaveBeenCalledTimes(1) // 不应该再次调用
      expect(result.current.data).toBe('cached data')
    })

    it('应该在缓存过期后重新请求', async () => {
      const mockService = vi.fn()
        .mockResolvedValueOnce('first')
        .mockResolvedValueOnce('second')

      const { result } = renderHook(() =>
        useRequest(mockService, {
          manual: true,
          cacheKey: 'test-cache',
          cacheTime: 1000, // 1秒缓存
        })
      )

      // 第一次请求
      act(() => {
        result.current.run()
      })

      await waitFor(() => {
        expect(result.current.data).toBe('first')
      })

      // 等待缓存过期
      act(() => {
        vi.advanceTimersByTime(1100)
      })

      // 第二次请求
      act(() => {
        result.current.run()
      })

      await waitFor(() => {
        expect(result.current.data).toBe('second')
      })

      expect(mockService).toHaveBeenCalledTimes(2)
    })
  })

  describe('防抖功能', () => {
    it('应该实现防抖', async () => {
      const mockService = vi.fn().mockResolvedValue('debounced')

      const { result } = renderHook(() =>
        useRequest(mockService, {
          manual: true,
          debounceWait: 500,
        })
      )

      // 快速调用多次
      act(() => {
        result.current.run()
        result.current.run()
        result.current.run()
      })

      // 未到时间，不应该执行
      expect(mockService).not.toHaveBeenCalled()

      // 等待防抖时间
      await act(async () => {
        vi.advanceTimersByTime(500)
      })

      await waitFor(() => {
        expect(mockService).toHaveBeenCalledTimes(1)
      })
    })
  })

  describe('轮询功能', () => {
    it('应该按间隔轮询', async () => {
      const mockService = vi.fn().mockResolvedValue('polling data')

      renderHook(() =>
        useRequest(mockService, {
          pollingInterval: 1000, // 每秒轮询
        })
      )

      // 初始自动执行
      await act(async () => {
        await vi.runAllTimersAsync()
      })

      expect(mockService).toHaveBeenCalledTimes(1)

      // 第一次轮询
      await act(async () => {
        vi.advanceTimersByTime(1000)
        await vi.runAllTimersAsync()
      })

      expect(mockService).toHaveBeenCalledTimes(2)

      // 第二次轮询
      await act(async () => {
        vi.advanceTimersByTime(1000)
        await vi.runAllTimersAsync()
      })

      expect(mockService).toHaveBeenCalledTimes(3)
    })
  })

  describe('并发请求处理', () => {
    it('应该只保留最新请求的结果', async () => {
      let resolveFirst: (value: string) => void
      let resolveSecond: (value: string) => void

      const firstPromise = new Promise<string>(resolve => {
        resolveFirst = resolve
      })
      const secondPromise = new Promise<string>(resolve => {
        resolveSecond = resolve
      })

      const mockService = vi.fn()
        .mockReturnValueOnce(firstPromise)
        .mockReturnValueOnce(secondPromise)

      const { result } = renderHook(() =>
        useRequest(mockService, { manual: true })
      )

      // 发起第一个请求
      act(() => {
        result.current.run()
      })

      // 发起第二个请求
      act(() => {
        result.current.run()
      })

      // 先完成第二个请求
      await act(async () => {
        resolveSecond!('second')
        await vi.runAllTimersAsync()
      })

      await waitFor(() => {
        expect(result.current.data).toBe('second')
      })

      // 后完成第一个请求（应该被忽略）
      await act(async () => {
        resolveFirst!('first')
        await vi.runAllTimersAsync()
      })

      // 数据应该仍然是第二个请求的结果
      expect(result.current.data).toBe('second')
    })
  })

  describe('工具方法', () => {
    it('cancel 应该取消请求', async () => {
      const mockService = vi.fn().mockImplementation(() => 
        new Promise(resolve => setTimeout(() => resolve('data'), 1000))
      )

      const { result } = renderHook(() =>
        useRequest(mockService, { manual: true })
      )

      act(() => {
        result.current.run()
      })

      expect(result.current.loading).toBe(true)

      // 取消请求
      act(() => {
        result.current.cancel()
      })

      expect(result.current.loading).toBe(false)
    })

    it('refresh 应该重新执行请求', async () => {
      const mockService = vi.fn().mockResolvedValue('refreshed')

      const { result } = renderHook(() =>
        useRequest(mockService, { manual: true })
      )

      // 第一次请求
      act(() => {
        result.current.run()
      })

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      expect(mockService).toHaveBeenCalledTimes(1)

      // 刷新
      act(() => {
        result.current.refresh()
      })

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      expect(mockService).toHaveBeenCalledTimes(2)
    })

    it('mutate 应该更新数据和缓存', () => {
      const mockService = vi.fn().mockResolvedValue('initial')

      const { result } = renderHook(() =>
        useRequest(mockService, {
          manual: true,
          cacheKey: 'test-mutate',
        })
      )

      act(() => {
        result.current.mutate('mutated data')
      })

      expect(result.current.data).toBe('mutated data')

      // 再次请求应该使用更新后的缓存
      act(() => {
        result.current.run()
      })

      expect(result.current.data).toBe('mutated data')
    })
  })

  describe('runAsync 方法', () => {
    it('应该返回 Promise', async () => {
      const mockService = vi.fn().mockResolvedValue('async result')

      const { result } = renderHook(() =>
        useRequest(mockService, { manual: true })
      )

      const promise = result.current.runAsync()

      expect(promise).toBeInstanceOf(Promise)

      const data = await promise

      expect(data).toBe('async result')
    })

    it('应该在失败时 reject', async () => {
      const mockError = new Error('Async error')
      const mockService = vi.fn().mockRejectedValue(mockError)

      const { result } = renderHook(() =>
        useRequest(mockService, { manual: true })
      )

      await expect(result.current.runAsync()).rejects.toThrow('Async error')
    })
  })
})

