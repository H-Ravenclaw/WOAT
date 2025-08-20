type LogLevel = 'debug' | 'info' | 'warn' | 'error'

const isProd = process.env.NODE_ENV === 'production'

function log(level: LogLevel, ...args: any[]) {
  if (isProd && level === 'debug') return
  // 可按需扩展：上报服务、打点等
  // eslint-disable-next-line no-console
  ;(console as any)[level]?.(...args)
}

export const logger = {
  debug: (...args: any[]) => log('debug', ...args),
  info: (...args: any[]) => log('info', ...args),
  warn: (...args: any[]) => log('warn', ...args),
  error: (...args: any[]) => log('error', ...args),
}

export default logger
