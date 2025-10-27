/**
 * 验证工具函数测试
 */

import { describe, it, expect } from 'vitest'
import {
  isPhone,
  isEmail,
  isIdCard,
  isUrl,
  isIP,
  isPort,
  isEmpty,
  isNumber,
  isInteger,
  isPositive,
  getPasswordStrength,
  isUsername,
  isChinese,
  isEnglish,
  isCarNumber,
} from '../validate'

describe('validate.ts', () => {
  describe('isPhone', () => {
    it('应该验证有效的手机号', () => {
      expect(isPhone('13800138000')).toBe(true)
      expect(isPhone('13912345678')).toBe(true)
      expect(isPhone('15812345678')).toBe(true)
    })

    it('应该拒绝无效的手机号', () => {
      expect(isPhone('12345678901')).toBe(false)
      expect(isPhone('1380013800')).toBe(false)
      expect(isPhone('138001380000')).toBe(false)
      expect(isPhone('abc12345678')).toBe(false)
    })
  })

  describe('isEmail', () => {
    it('应该验证有效的邮箱', () => {
      expect(isEmail('test@example.com')).toBe(true)
      expect(isEmail('user.name@domain.co.uk')).toBe(true)
      expect(isEmail('user+tag@example.com')).toBe(true)
    })

    it('应该拒绝无效的邮箱', () => {
      expect(isEmail('test')).toBe(false)
      expect(isEmail('test@')).toBe(false)
      expect(isEmail('@example.com')).toBe(false)
      expect(isEmail('test@example')).toBe(false)
    })
  })

  describe('isIdCard', () => {
    it('应该验证有效的身份证号', () => {
      expect(isIdCard('110101199001011234')).toBe(true)
      expect(isIdCard('11010119900101123X')).toBe(true)
    })

    it('应该拒绝无效的身份证号', () => {
      expect(isIdCard('123456789012345678')).toBe(false)
      expect(isIdCard('11010119900101')).toBe(false)
      expect(isIdCard('abc10119900101123')).toBe(false)
    })
  })

  describe('isUrl', () => {
    it('应该验证有效的 URL', () => {
      expect(isUrl('https://example.com')).toBe(true)
      expect(isUrl('http://www.example.com')).toBe(true)
      expect(isUrl('https://example.com/path?query=value')).toBe(true)
    })

    it('应该拒绝无效的 URL', () => {
      expect(isUrl('example.com')).toBe(false)
      expect(isUrl('not a url')).toBe(false)
      expect(isUrl('ftp://example.com')).toBe(false)
    })
  })

  describe('isIP', () => {
    it('应该验证有效的 IPv4', () => {
      expect(isIP('192.168.1.1')).toBe(true)
      expect(isIP('10.0.0.1')).toBe(true)
      expect(isIP('127.0.0.1')).toBe(true)
    })

    it('应该拒绝无效的 IP', () => {
      expect(isIP('256.1.1.1')).toBe(false)
      expect(isIP('192.168.1')).toBe(false)
      expect(isIP('192.168.1.1.1')).toBe(false)
      expect(isIP('abc.def.ghi.jkl')).toBe(false)
    })
  })

  describe('isPort', () => {
    it('应该验证有效的端口号', () => {
      expect(isPort(80)).toBe(true)
      expect(isPort(443)).toBe(true)
      expect(isPort(8080)).toBe(true)
      expect(isPort(65535)).toBe(true)
    })

    it('应该拒绝无效的端口号', () => {
      expect(isPort(0)).toBe(false)
      expect(isPort(-1)).toBe(false)
      expect(isPort(65536)).toBe(false)
      expect(isPort(99999)).toBe(false)
    })
  })

  describe('isEmpty', () => {
    it('应该判断空值', () => {
      expect(isEmpty(null)).toBe(true)
      expect(isEmpty(undefined)).toBe(true)
      expect(isEmpty('')).toBe(true)
      expect(isEmpty([])).toBe(true)
      expect(isEmpty({})).toBe(true)
    })

    it('应该判断非空值', () => {
      expect(isEmpty('text')).toBe(false)
      expect(isEmpty(0)).toBe(false)
      expect(isEmpty([1, 2])).toBe(false)
      expect(isEmpty({ key: 'value' })).toBe(false)
    })
  })

  describe('isNumber', () => {
    it('应该验证数字', () => {
      expect(isNumber(0)).toBe(true)
      expect(isNumber(123)).toBe(true)
      expect(isNumber(-456)).toBe(true)
      expect(isNumber(3.14)).toBe(true)
      expect(isNumber('123')).toBe(true)
    })

    it('应该拒绝非数字', () => {
      expect(isNumber('abc')).toBe(false)
      expect(isNumber(NaN)).toBe(false)
      expect(isNumber(Infinity)).toBe(false)
    })
  })

  describe('isInteger', () => {
    it('应该验证整数', () => {
      expect(isInteger(0)).toBe(true)
      expect(isInteger(123)).toBe(true)
      expect(isInteger(-456)).toBe(true)
      expect(isInteger('123')).toBe(true)
    })

    it('应该拒绝小数', () => {
      expect(isInteger(3.14)).toBe(false)
      expect(isInteger('3.14')).toBe(false)
    })
  })

  describe('isPositive', () => {
    it('应该验证正数', () => {
      expect(isPositive(1)).toBe(true)
      expect(isPositive(100)).toBe(true)
      expect(isPositive(0.1)).toBe(true)
    })

    it('应该拒绝非正数', () => {
      expect(isPositive(0)).toBe(false)
      expect(isPositive(-1)).toBe(false)
      expect(isPositive(-100)).toBe(false)
    })
  })

  describe('getPasswordStrength', () => {
    it('应该返回弱密码', () => {
      expect(getPasswordStrength('123')).toBe('弱')
      expect(getPasswordStrength('abc')).toBe('弱')
      expect(getPasswordStrength('12345')).toBe('弱')
    })

    it('应该返回中等密码', () => {
      expect(getPasswordStrength('abc123')).toBe('中')
      expect(getPasswordStrength('password123')).toBe('中')
    })

    it('应该返回强密码', () => {
      expect(getPasswordStrength('Abc123!@#')).toBe('强')
      expect(getPasswordStrength('P@ssw0rd')).toBe('强')
    })
  })

  describe('isUsername', () => {
    it('应该验证有效的用户名', () => {
      expect(isUsername('admin')).toBe(true)
      expect(isUsername('user123')).toBe(true)
      expect(isUsername('test_user')).toBe(true)
    })

    it('应该拒绝无效的用户名', () => {
      expect(isUsername('ab')).toBe(false) // 太短
      expect(isUsername('a'.repeat(21))).toBe(false) // 太长
      expect(isUsername('user@')).toBe(false) // 特殊字符
      expect(isUsername('123')).toBe(false) // 纯数字
    })
  })

  describe('isChinese', () => {
    it('应该验证中文', () => {
      expect(isChinese('你好')).toBe(true)
      expect(isChinese('测试')).toBe(true)
    })

    it('应该拒绝非中文', () => {
      expect(isChinese('hello')).toBe(false)
      expect(isChinese('123')).toBe(false)
      expect(isChinese('你好world')).toBe(false)
    })
  })

  describe('isEnglish', () => {
    it('应该验证英文', () => {
      expect(isEnglish('hello')).toBe(true)
      expect(isEnglish('WORLD')).toBe(true)
    })

    it('应该拒绝非英文', () => {
      expect(isEnglish('你好')).toBe(false)
      expect(isEnglish('123')).toBe(false)
      expect(isEnglish('hello123')).toBe(false)
    })
  })

  describe('isCarNumber', () => {
    it('应该验证有效的车牌号', () => {
      expect(isCarNumber('京A12345')).toBe(true)
      expect(isCarNumber('沪B88888')).toBe(true)
      expect(isCarNumber('粤C12345D')).toBe(true) // 新能源车牌
    })

    it('应该拒绝无效的车牌号', () => {
      expect(isCarNumber('京12345')).toBe(false)
      expect(isCarNumber('A12345')).toBe(false)
      expect(isCarNumber('京A1234')).toBe(false) // 太短
    })
  })
})

