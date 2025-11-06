/**
 * Cron表达式工具函数
 */

// Cron表达式映射表
export const CRON_LABEL_MAP: Record<string, string> = {
  '0 */10 * * * ?': '每 10 分钟',
  '0 */30 * * * ?': '每 30 分钟',
  '0 0 * * * ?': '每小时',
  '0 0 0 * * ?': '每天',
  '0 0 0 ? * 1': '每周',
  '0 0 0 1 * ?': '每月'
}

// 采集周期选项（用于表单）
export const CRON_OPTIONS = [
  { label: '每 10 分钟', value: '0 */10 * * * ?' },
  { label: '每 30 分钟', value: '0 */30 * * * ?' },
  { label: '每小时', value: '0 0 * * * ?' },
  { label: '每天', value: '0 0 0 * * ?' },
  { label: '每周', value: '0 0 0 ? * 1' },
  { label: '每月', value: '0 0 0 1 * ?' }
]

/**
 * 将cron表达式转换为易读文本
 * @param cron - cron表达式
 * @returns 易读的文本描述，如果未找到映射则返回原始cron表达式
 */
export const getCronLabel = (cron: string): string => {
  return CRON_LABEL_MAP[cron] || cron
}

