/**
 * 日期时间工具函数
 */

import dayjs from 'dayjs'
import { DateFormat } from '../constants'

// 导出dayjs实例
export { dayjs }

/**
 * 格式化日期
 */
export function formatDate(date: any, format: string = DateFormat.DATE): string {
  if (!date) return ''
  return dayjs(date).format(format)
}

/**
 * 格式化日期时间
 */
export function formatDateTime(date: any, format: string = DateFormat.DATETIME): string {
  return formatDate(date, format)
}

/**
 * 格式化时间
 */
export function formatTime(date: any, format: string = DateFormat.TIME): string {
  return formatDate(date, format)
}

/**
 * 相对时间
 */
export function fromNow(date: any): string {
  if (!date) return ''
  
  const diff = dayjs().diff(dayjs(date), 'second')
  
  if (diff < 60) return '刚刚'
  if (diff < 3600) return `${Math.floor(diff / 60)}分钟前`
  if (diff < 86400) return `${Math.floor(diff / 3600)}小时前`
  if (diff < 604800) return `${Math.floor(diff / 86400)}天前`
  
  return formatDate(date)
}

/**
 * 是否为今天
 */
export function isToday(date: any): boolean {
  return dayjs(date).isSame(dayjs(), 'day')
}

/**
 * 是否为本周
 */
export function isThisWeek(date: any): boolean {
  return dayjs(date).isSame(dayjs(), 'week')
}

/**
 * 是否为本月
 */
export function isThisMonth(date: any): boolean {
  return dayjs(date).isSame(dayjs(), 'month')
}

/**
 * 获取日期范围
 */
export function getDateRange(type: 'today' | 'week' | 'month' | 'year'): [string, string] {
  const now = dayjs()
  let start: dayjs.Dayjs
  let end: dayjs.Dayjs
  
  switch (type) {
    case 'today':
      start = now.startOf('day')
      end = now.endOf('day')
      break
    
    case 'week':
      start = now.startOf('week')
      end = now.endOf('week')
      break
    
    case 'month':
      start = now.startOf('month')
      end = now.endOf('month')
      break
    
    case 'year':
      start = now.startOf('year')
      end = now.endOf('year')
      break
  }
  
  return [start.format(DateFormat.DATETIME), end.format(DateFormat.DATETIME)]
}
