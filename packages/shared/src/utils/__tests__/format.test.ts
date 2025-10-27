/**
 * 格式化工具函数测试
 */

import { describe, it, expect } from 'vitest'
import {
  formatMoney,
  formatNumber,
  formatPercent,
  formatFileSize,
  formatPhone,
  formatIdCard,
  formatBankCard,
  desensitize,
  capitalize,
  kebabCase,
  camelCase,
} from '../format'

describe('format.ts', () => {
  describe('formatMoney', () => {
    it('应该正确格式化金额', () => {
      expect(formatMoney(1000)).toBe('¥1,000.00')
      expect(formatMoney(1000000)).toBe('¥1,000,000.00')
      expect(formatMoney(0)).toBe('¥0.00')
      expect(formatMoney(-1000)).toBe('-¥1,000.00')
    })

    it('应该处理小数', () => {
      expect(formatMoney(1000.5)).toBe('¥1,000.50')
      expect(formatMoney(1000.123)).toBe('¥1,000.12')
    })

    it('应该支持自定义参数', () => {
      expect(formatMoney(1000, { symbol: '$' })).toBe('$1,000.00')
      expect(formatMoney(1000, { precision: 0 })).toBe('¥1,000')
    })
  })

  describe('formatNumber', () => {
    it('应该正确格式化数字', () => {
      expect(formatNumber(1000)).toBe('1,000')
      expect(formatNumber(1000000)).toBe('1,000,000')
      expect(formatNumber(0)).toBe('0')
    })

    it('应该支持自定义分隔符', () => {
      expect(formatNumber(1000, { separator: ' ' })).toBe('1 000')
    })
  })

  describe('formatPercent', () => {
    it('应该正确格式化百分比', () => {
      expect(formatPercent(0.5)).toBe('50.00%')
      expect(formatPercent(0.856)).toBe('85.60%')
      expect(formatPercent(1)).toBe('100.00%')
      expect(formatPercent(0)).toBe('0.00%')
    })

    it('应该支持自定义精度', () => {
      expect(formatPercent(0.856, 1)).toBe('85.6%')
      expect(formatPercent(0.856, 0)).toBe('86%')
    })
  })

  describe('formatFileSize', () => {
    it('应该正确格式化文件大小', () => {
      expect(formatFileSize(0)).toBe('0 B')
      expect(formatFileSize(500)).toBe('500 B')
      expect(formatFileSize(1024)).toBe('1.00 KB')
      expect(formatFileSize(1024 * 1024)).toBe('1.00 MB')
      expect(formatFileSize(1024 * 1024 * 1024)).toBe('1.00 GB')
      expect(formatFileSize(1024 * 1024 * 1024 * 1024)).toBe('1.00 TB')
    })

    it('应该处理小数', () => {
      expect(formatFileSize(1536)).toBe('1.50 KB')
      expect(formatFileSize(1024000)).toBe('1000.00 KB')
    })
  })

  describe('formatPhone', () => {
    it('应该正确格式化手机号', () => {
      expect(formatPhone('13800138000')).toBe('138 0013 8000')
      expect(formatPhone('13812345678')).toBe('138 1234 5678')
    })

    it('应该处理非法输入', () => {
      expect(formatPhone('')).toBe('')
      expect(formatPhone('123')).toBe('123')
    })
  })

  describe('formatIdCard', () => {
    it('应该正确格式化身份证号', () => {
      expect(formatIdCard('110101199001011234')).toBe('110101 19900101 1234')
    })

    it('应该处理非法输入', () => {
      expect(formatIdCard('')).toBe('')
      expect(formatIdCard('123')).toBe('123')
    })
  })

  describe('formatBankCard', () => {
    it('应该正确格式化银行卡号', () => {
      expect(formatBankCard('6222021234567890123')).toBe('6222 0212 3456 7890 123')
    })

    it('应该处理非法输入', () => {
      expect(formatBankCard('')).toBe('')
    })
  })

  describe('desensitize', () => {
    it('应该正确脱敏手机号', () => {
      expect(desensitize('13800138000', 'phone')).toBe('138****8000')
    })

    it('应该正确脱敏邮箱', () => {
      expect(desensitize('test@example.com', 'email')).toBe('t***@example.com')
    })

    it('应该正确脱敏身份证', () => {
      expect(desensitize('110101199001011234', 'idCard')).toBe('110101********1234')
    })

    it('应该正确脱敏银行卡', () => {
      expect(desensitize('6222021234567890123', 'bankCard')).toBe('622202*********0123')
    })

    it('应该正确脱敏姓名', () => {
      expect(desensitize('张三', 'name')).toBe('张*')
      expect(desensitize('欧阳锋', 'name')).toBe('欧**')
    })
  })

  describe('capitalize', () => {
    it('应该正确转换首字母大写', () => {
      expect(capitalize('hello')).toBe('Hello')
      expect(capitalize('world')).toBe('World')
      expect(capitalize('HELLO')).toBe('Hello')
    })

    it('应该处理空字符串', () => {
      expect(capitalize('')).toBe('')
    })
  })

  describe('kebabCase', () => {
    it('应该正确转换为 kebab-case', () => {
      expect(kebabCase('helloWorld')).toBe('hello-world')
      expect(kebabCase('HelloWorld')).toBe('hello-world')
      expect(kebabCase('hello_world')).toBe('hello-world')
      expect(kebabCase('hello world')).toBe('hello-world')
    })
  })

  describe('camelCase', () => {
    it('应该正确转换为 camelCase', () => {
      expect(camelCase('hello-world')).toBe('helloWorld')
      expect(camelCase('hello_world')).toBe('helloWorld')
      expect(camelCase('hello world')).toBe('helloWorld')
      expect(camelCase('HelloWorld')).toBe('helloWorld')
    })
  })
})

