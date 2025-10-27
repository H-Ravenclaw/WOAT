/**
 * 测试工具函数
 * 提供常用的测试辅助方法
 */

import { ReactElement } from 'react'
import { render, RenderOptions } from '@testing-library/react'
import { vi } from 'vitest'

// ========================================
// React Testing 工具
// ========================================

/**
 * 自定义渲染函数
 * 可以添加全局 Provider
 */
export function renderWithProviders(
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) {
  return render(ui, { ...options })
}

// ========================================
// Mock 工具
// ========================================

/**
 * 创建 Mock 函数
 */
export function createMockFn<T extends (...args: any[]) => any>() {
  return vi.fn<T>()
}

/**
 * 创建 Promise Mock
 */
export function createPromiseMock<T>(value: T, delay = 0) {
  return vi.fn(() => 
    new Promise<T>((resolve) => {
      setTimeout(() => resolve(value), delay)
    })
  )
}

/**
 * 创建失败的 Promise Mock
 */
export function createRejectedPromiseMock(error: Error, delay = 0) {
  return vi.fn(() => 
    new Promise((_, reject) => {
      setTimeout(() => reject(error), delay)
    })
  )
}

// ========================================
// 等待工具
// ========================================

/**
 * 等待指定时间
 */
export function wait(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

/**
 * 等待条件满足
 */
export async function waitFor(
  condition: () => boolean,
  timeout = 3000,
  interval = 50
): Promise<void> {
  const startTime = Date.now()
  
  while (Date.now() - startTime < timeout) {
    if (condition()) {
      return
    }
    await wait(interval)
  }
  
  throw new Error(`Timeout waiting for condition after ${timeout}ms`)
}

// ========================================
// 数据生成工具
// ========================================

/**
 * 生成随机 ID
 */
export function generateId() {
  return Math.random().toString(36).substr(2, 9)
}

/**
 * 生成随机字符串
 */
export function randomString(length = 10) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  let result = ''
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

/**
 * 生成随机数字
 */
export function randomNumber(min = 0, max = 100) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

/**
 * 生成随机日期
 */
export function randomDate(start = new Date(2020, 0, 1), end = new Date()) {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()))
}

// ========================================
// 断言工具
// ========================================

/**
 * 断言 Promise 被 resolve
 */
export async function expectResolved<T>(promise: Promise<T>) {
  await expect(promise).resolves.toBeDefined()
}

/**
 * 断言 Promise 被 reject
 */
export async function expectRejected(promise: Promise<any>) {
  await expect(promise).rejects.toThrow()
}

/**
 * 断言函数被调用指定次数
 */
export function expectCalledTimes(fn: any, times: number) {
  expect(fn).toHaveBeenCalledTimes(times)
}

/**
 * 断言函数被调用时的参数
 */
export function expectCalledWith(fn: any, ...args: any[]) {
  expect(fn).toHaveBeenCalledWith(...args)
}

// ========================================
// Console Mock
// ========================================

/**
 * 临时抑制 console 输出
 */
export function suppressConsole() {
  const originalError = console.error
  const originalWarn = console.warn
  const originalLog = console.log
  
  beforeAll(() => {
    console.error = vi.fn()
    console.warn = vi.fn()
    console.log = vi.fn()
  })
  
  afterAll(() => {
    console.error = originalError
    console.warn = originalWarn
    console.log = originalLog
  })
}

