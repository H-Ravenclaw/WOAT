/**
 * 日期工具函数测试
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import {
  formatDate,
  formatDateTime,
  formatTime,
  fromNow,
  isToday,
  isThisWeek,
  isThisMonth,
  getDateRange,
  dayjs,
} from '../date'

describe('date.ts', () => {
  // 固定当前时间用于测试
  const mockDate = new Date('2024-01-15 12:00:00')
  
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(mockDate)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('formatDate', () => {
    it('应该正确格式化日期', () => {
      const date = new Date('2024-01-01')
      expect(formatDate(date)).toBe('2024-01-01')
    })

    it('应该处理字符串输入', () => {
      expect(formatDate('2024-01-01')).toBe('2024-01-01')
    })

    it('应该支持自定义格式', () => {
      const date = new Date('2024-01-01')
      expect(formatDate(date, 'YYYY年MM月DD日')).toBe('2024年01月01日')
    })
  })

  describe('formatDateTime', () => {
    it('应该正确格式化日期时间', () => {
      const date = new Date('2024-01-01 12:30:45')
      expect(formatDateTime(date)).toBe('2024-01-01 12:30:45')
    })
  })

  describe('formatTime', () => {
    it('应该正确格式化时间', () => {
      const date = new Date('2024-01-01 12:30:45')
      expect(formatTime(date)).toBe('12:30:45')
    })
  })

  describe('fromNow', () => {
    it('应该显示相对时间', () => {
      const oneHourAgo = dayjs().subtract(1, 'hour').toDate()
      expect(fromNow(oneHourAgo)).toContain('小时前')
      
      const tomorrow = dayjs().add(1, 'day').toDate()
      expect(fromNow(tomorrow)).toContain('小时内')
    })
  })

  describe('isToday', () => {
    it('应该判断是否今天', () => {
      expect(isToday(mockDate)).toBe(true)
      expect(isToday(new Date('2024-01-14'))).toBe(false)
      expect(isToday(new Date('2024-01-16'))).toBe(false)
    })
  })

  describe('isThisWeek', () => {
    it('应该判断是否本周', () => {
      // 2024-01-15 是星期一
      expect(isThisWeek(new Date('2024-01-15'))).toBe(true)
      expect(isThisWeek(new Date('2024-01-14'))).toBe(true) // 上周日
      expect(isThisWeek(new Date('2024-01-07'))).toBe(false)
    })
  })

  describe('isThisMonth', () => {
    it('应该判断是否本月', () => {
      expect(isThisMonth(new Date('2024-01-01'))).toBe(true)
      expect(isThisMonth(new Date('2024-01-31'))).toBe(true)
      expect(isThisMonth(new Date('2023-12-31'))).toBe(false)
      expect(isThisMonth(new Date('2024-02-01'))).toBe(false)
    })
  })

  describe('getDateRange', () => {
    it('应该获取今天的时间范围', () => {
      const [start, end] = getDateRange('today')
      expect(dayjs(start).format('YYYY-MM-DD')).toBe('2024-01-15')
      expect(dayjs(end).format('YYYY-MM-DD')).toBe('2024-01-15')
    })

    it('应该获取本周的时间范围', () => {
      const [start, end] = getDateRange('week')
      expect(dayjs(start).day()).toBe(1) // 周一
      expect(dayjs(end).day()).toBe(0) // 周日
    })

    it('应该获取本月的时间范围', () => {
      const [start, end] = getDateRange('month')
      expect(dayjs(start).date()).toBe(1)
      expect(dayjs(end).date()).toBe(31)
    })

    it('应该获取最近7天的时间范围', () => {
      const [start, end] = getDateRange('last7days')
      const daysDiff = dayjs(end).diff(dayjs(start), 'day')
      expect(daysDiff).toBe(6)
    })

    it('应该获取最近30天的时间范围', () => {
      const [start, end] = getDateRange('last30days')
      const daysDiff = dayjs(end).diff(dayjs(start), 'day')
      expect(daysDiff).toBe(29)
    })
  })

  describe('dayjs', () => {
    it('应该正确配置中文', () => {
      const date = dayjs('2024-01-01')
      expect(date.format('MMMM')).toBe('一月')
      expect(date.format('dddd')).toBe('星期一')
    })
  })
})

