import type { MessageInstance } from 'antd/es/message/interface'

const pickFirstString = (...candidates: unknown[]): string | undefined => {
  for (const value of candidates) {
    if (typeof value === 'string' && value.trim()) {
      return value.trim()
    }
  }
  return undefined
}

/**
 * 提取后端或异常对象中的报错文案
 */
export const getErrorMessage = (error: any): string | undefined => {
  if (!error) return undefined

  const responseData = error?.response?.data || error?.data
  const message = pickFirstString(
    responseData?.message,
    responseData?.msg,
    responseData?.error,
    error?.message,
    error?.msg,
    typeof error === 'string' ? error : undefined
  )

  return message
}

export type ErrorMessageApi = Pick<MessageInstance, 'error'>

/**
 * 根据后端返回的 message 优先展示错误信息，避免被通用文案覆盖
 */
export const showErrorMessage = (
  messageApi: ErrorMessageApi,
  error: any,
  fallback?: string
) => {
  const message = getErrorMessage(error) ?? fallback
  if (!message) return
  messageApi.error(message)
}
