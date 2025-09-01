import type { Rule } from 'antd/es/form'

// 通用校验规则
export const ValidationRules = {
  // 必填
  required: (message?: string): Rule => ({
    required: true,
    message: message || '此字段为必填项',
  }),

  // 账号校验
  account: (): Rule[] => [
    { required: true, message: '请输入账号' },
    { min: 3, max: 20, message: '账号长度为3-20个字符' },
    { pattern: /^[a-zA-Z0-9_]+$/, message: '账号只能包含字母、数字和下划线' },
  ],

  // 用户名校验
  username: (maxLength = 50): Rule[] => [
    { required: true, message: '请输入用户名' },
    { max: maxLength, message: `用户名不能超过${maxLength}个字符` },
  ],

  // 手机号校验
  phone: (required = false): Rule[] => {
    const rules: Rule[] = [
      { pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号' },
    ]
    if (required) {
      rules.unshift({ required: true, message: '请输入手机号' })
    }
    return rules
  },

  // 邮箱校验
  email: (required = false): Rule[] => {
    const rules: Rule[] = [
      { type: 'email', message: '请输入有效的邮箱地址' },
    ]
    if (required) {
      rules.unshift({ required: true, message: '请输入邮箱' })
    }
    return rules
  },

  // 密码校验
  password: (minLength = 6): Rule[] => [
    { required: true, message: '请输入密码' },
    { min: minLength, message: `密码至少${minLength}个字符` },
  ],

  // 长度校验
  length: (min?: number, max?: number): Rule => {
    if (min && max) {
      return { min, max, message: `长度应在${min}-${max}个字符之间` }
    }
    if (min) {
      return { min, message: `长度不能少于${min}个字符` }
    }
    if (max) {
      return { max, message: `长度不能超过${max}个字符` }
    }
    return {}
  },

  // 数字校验
  number: (min?: number, max?: number): Rule[] => {
    const rules: Rule[] = [
      { type: 'number', message: '请输入有效数字' },
    ]
    if (min !== undefined) {
      rules.push({ min, message: `数值不能小于${min}` })
    }
    if (max !== undefined) {
      rules.push({ max, message: `数值不能大于${max}` })
    }
    return rules
  },

  // 正整数校验
  positiveInteger: (): Rule => ({
    pattern: /^[1-9]\d*$/, 
    message: '请输入正整数',
  }),

  // URL校验
  url: (): Rule => ({
    type: 'url',
    message: '请输入有效的URL地址',
  }),

  // 身份证号校验
  idCard: (): Rule => ({
    pattern: /^[1-9]\d{5}(18|19|20)\d{2}((0[1-9])|(1[0-2]))(([0-2][1-9])|10|20|30|31)\d{3}[0-9Xx]$/,
    message: '请输入有效的身份证号',
  }),

  // 自定义正则校验
  pattern: (regex: RegExp, message: string): Rule => ({
    pattern: regex,
    message,
  }),
}
