/**
 * 格式化工具函数
 */

/**
 * 格式化金额
 */
export function formatMoney(value: number | string, precision: number = 2): string {
  const num = typeof value === 'string' ? parseFloat(value) : value
  if (isNaN(num)) return '0.00'
  
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY',
    minimumFractionDigits: precision,
    maximumFractionDigits: precision
  }).format(num)
}

/**
 * 格式化数字（千分位）
 */
export function formatNumber(value: number | string, precision?: number): string {
  const num = typeof value === 'string' ? parseFloat(value) : value
  if (isNaN(num)) return '0'
  
  const options: Intl.NumberFormatOptions = {
    minimumFractionDigits: precision,
    maximumFractionDigits: precision
  }
  
  return new Intl.NumberFormat('zh-CN', options).format(num)
}

/**
 * 格式化百分比
 */
export function formatPercent(value: number | string, precision: number = 2): string {
  const num = typeof value === 'string' ? parseFloat(value) : value
  if (isNaN(num)) return '0%'
  
  return `${(num * 100).toFixed(precision)}%`
}

/**
 * 格式化文件大小
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'
  
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`
}

/**
 * 格式化手机号
 */
export function formatPhone(phone: string): string {
  if (!phone || phone.length !== 11) return phone
  return phone.replace(/(\d{3})(\d{4})(\d{4})/, '$1 $2 $3')
}

/**
 * 格式化身份证号
 */
export function formatIdCard(idCard: string): string {
  if (!idCard || idCard.length !== 18) return idCard
  return idCard.replace(/(\d{6})(\d{8})(\d{4})/, '$1 $2 $3')
}

/**
 * 格式化银行卡号
 */
export function formatBankCard(cardNo: string): string {
  if (!cardNo) return cardNo
  return cardNo.replace(/(\d{4})(?=\d)/g, '$1 ')
}

/**
 * 脱敏处理
 */
export function desensitize(str: string, type: 'phone' | 'idCard' | 'bankCard' | 'name' | 'email'): string {
  if (!str) return ''
  
  switch (type) {
    case 'phone':
      return str.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')
    
    case 'idCard':
      return str.replace(/(\d{6})\d{8}(\d{4})/, '$1********$2')
    
    case 'bankCard':
      return str.replace(/(\d{4})\d+(\d{4})/, '$1 **** **** $2')
    
    case 'name':
      if (str.length === 2) {
        return str[0] + '*'
      } else if (str.length > 2) {
        return str[0] + '*'.repeat(str.length - 2) + str[str.length - 1]
      }
      return str
    
    case 'email':
      const [name, domain] = str.split('@')
      if (name.length <= 3) {
        return name[0] + '**@' + domain
      }
      return name.substring(0, 3) + '***@' + domain
    
    default:
      return str
  }
}

/**
 * 首字母大写
 */
export function capitalize(str: string): string {
  if (!str) return ''
  return str.charAt(0).toUpperCase() + str.slice(1)
}

/**
 * 驼峰转短横线
 */
export function kebabCase(str: string): string {
  return str.replace(/[A-Z]/g, (match, offset) => {
    return (offset > 0 ? '-' : '') + match.toLowerCase()
  })
}

/**
 * 短横线转驼峰
 */
export function camelCase(str: string): string {
  return str.replace(/-(\w)/g, (_, letter) => letter.toUpperCase())
}
