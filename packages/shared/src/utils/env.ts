/**
 * 环境变量验证工具
 * 使用 Zod 进行环境变量的类型安全验证
 */

import { z, ZodError } from 'zod'
import { ConfigError } from '../services/error'

// ========================================
// 环境变量类型定义
// ========================================

/**
 * 通用 Vite 环境变量 Schema
 */
export const ViteEnvSchema = z.object({
  // 应用基础配置
  VITE_APP_TITLE: z.string().default('Application'),
  VITE_APP_VERSION: z.string().optional(),
  VITE_APP_DESCRIPTION: z.string().optional(),

  // API 配置
  VITE_API_BASE_URL: z.string().url('API_BASE_URL must be a valid URL').optional(),
  VITE_API_TIMEOUT: z.string().regex(/^\d+$/, 'API_TIMEOUT must be a number').transform(Number).default('30000'),

  // 认证配置
  VITE_LOGIN_URL: z.string().default('/login'),
  VITE_ADMIN_BASE_PATH: z.string().default('/admin'),
  VITE_PORTAL_URL: z.string().url('PORTAL_URL must be a valid URL').optional(),

  // 功能开关
  VITE_ENABLE_MOCK: z.string().transform(val => val === 'true').default('false'),
  VITE_ENABLE_PWA: z.string().transform(val => val === 'true').default('false'),
  VITE_ENABLE_ANALYTICS: z.string().transform(val => val === 'true').default('false'),

  // Vite 内置环境变量
  DEV: z.boolean().default(true),
  PROD: z.boolean().default(false),
  SSR: z.boolean().default(false),
  MODE: z.enum(['development', 'production', 'test']).default('development'),
  BASE_URL: z.string().default('/'),
})

/**
 * Admin 应用环境变量 Schema
 */
export const AdminEnvSchema = ViteEnvSchema.extend({
  // Admin 特定配置
  VITE_ADMIN_BASE_PATH: z.string().default('/cm'),
  VITE_ADMIN_TITLE: z.string().default('管理后台'),
})

/**
 * Portal 应用环境变量 Schema
 */
export const PortalEnvSchema = ViteEnvSchema.extend({
  // Portal 特定配置
  VITE_PORTAL_TITLE: z.string().default('门户网站'),
  VITE_ENABLE_3D: z.string().transform(val => val === 'true').default('false'),
})

// ========================================
// 类型导出
// ========================================

export type ViteEnv = z.infer<typeof ViteEnvSchema>
export type AdminEnv = z.infer<typeof AdminEnvSchema>
export type PortalEnv = z.infer<typeof PortalEnvSchema>

// ========================================
// 验证函数
// ========================================

/**
 * 格式化 Zod 错误信息
 */
function formatZodError(error: ZodError): string {
  return error.errors
    .map(err => `${err.path.join('.')}: ${err.message}`)
    .join('\n')
}

/**
 * 验证环境变量
 * @param schema Zod Schema
 * @param env 环境变量对象（默认为 import.meta.env）
 * @param throwOnError 是否在验证失败时抛出错误（默认为 true）
 * @returns 验证后的环境变量
 */
export function validateEnv<T extends z.ZodType>(
  schema: T,
  env: Record<string, any> = import.meta.env,
  throwOnError: boolean = true
): z.infer<T> {
  try {
    const validated = schema.parse(env)
    console.log('✅ 环境变量验证成功')
    return validated
  } catch (error) {
    if (error instanceof ZodError) {
      const errorMessage = `环境变量验证失败:\n${formatZodError(error)}`
      console.error('❌ ' + errorMessage)

      if (throwOnError) {
        throw new ConfigError(errorMessage, 'ENV_VALIDATION_FAILED', error)
      }
    }
    throw error
  }
}

/**
 * 安全地验证环境变量（不抛出错误）
 * @param schema Zod Schema
 * @param env 环境变量对象
 * @returns 验证结果对象 { success: boolean, data?: T, error?: string }
 */
export function safeValidateEnv<T extends z.ZodType>(
  schema: T,
  env: Record<string, any> = import.meta.env
): { success: true; data: z.infer<T> } | { success: false; error: string } {
  const result = schema.safeParse(env)

  if (result.success) {
    return { success: true, data: result.data }
  } else {
    return {
      success: false,
      error: formatZodError(result.error),
    }
  }
}

/**
 * 获取环境变量（带默认值）
 * @param key 环境变量键
 * @param defaultValue 默认值
 * @returns 环境变量值
 */
export function getEnv(key: string, defaultValue?: string): string | undefined {
  const value = import.meta.env[key]
  return value !== undefined ? String(value) : defaultValue
}

/**
 * 获取环境变量（布尔类型）
 * @param key 环境变量键
 * @param defaultValue 默认值
 * @returns 布尔值
 */
export function getBooleanEnv(key: string, defaultValue: boolean = false): boolean {
  const value = import.meta.env[key]
  if (value === undefined) return defaultValue
  return value === 'true' || value === '1' || value === true
}

/**
 * 获取环境变量（数字类型）
 * @param key 环境变量键
 * @param defaultValue 默认值
 * @returns 数字值
 */
export function getNumberEnv(key: string, defaultValue: number = 0): number {
  const value = import.meta.env[key]
  if (value === undefined) return defaultValue
  const num = Number(value)
  return isNaN(num) ? defaultValue : num
}

/**
 * 检查是否为开发环境
 */
export function isDev(): boolean {
  return import.meta.env.DEV === true || import.meta.env.MODE === 'development'
}

/**
 * 检查是否为生产环境
 */
export function isProd(): boolean {
  return import.meta.env.PROD === true || import.meta.env.MODE === 'production'
}

/**
 * 检查是否为测试环境
 */
export function isTest(): boolean {
  return import.meta.env.MODE === 'test'
}

/**
 * 打印环境变量（开发模式）
 * 敏感信息会被脱敏
 */
export function printEnv(env: Record<string, any> = import.meta.env): void {
  if (!isDev()) return

  console.group('🔧 环境变量')

  const sensitiveKeys = ['password', 'secret', 'key', 'token', 'api_key']
  const envEntries = Object.entries(env)
    .filter(([key]) => key.startsWith('VITE_') || ['MODE', 'DEV', 'PROD', 'SSR', 'BASE_URL'].includes(key))
    .sort(([a], [b]) => a.localeCompare(b))

  envEntries.forEach(([key, value]) => {
    const isSensitive = sensitiveKeys.some(sk => key.toLowerCase().includes(sk))
    const displayValue = isSensitive ? '***' : value
    console.log(`${key}: ${displayValue}`)
  })

  console.groupEnd()
}

// ========================================
// 环境配置构建器
// ========================================

/**
 * 环境配置构建器
 * 用于创建自定义的环境变量 Schema
 */
export class EnvBuilder<T extends z.ZodRawShape = {}> {
  private schema: z.ZodObject<T>

  constructor(initialSchema?: z.ZodObject<T>) {
    this.schema = initialSchema || (z.object({}) as any)
  }

  /**
   * 添加字符串字段
   */
  addString(key: string, options?: { required?: boolean; default?: string; description?: string }): EnvBuilder<T> {
    const field = options?.required
      ? z.string({ required_error: `${key} is required` })
      : z.string().optional()

    const fieldWithDefault = options?.default ? field.default(options.default) : field

    this.schema = this.schema.extend({ [key]: fieldWithDefault } as any) as any
    return this
  }

  /**
   * 添加数字字段
   */
  addNumber(key: string, options?: { required?: boolean; default?: number; min?: number; max?: number }): EnvBuilder<T> {
    let field = z.string().regex(/^\d+$/, `${key} must be a number`).transform(Number)

    if (options?.min !== undefined) {
      field = field.refine(val => val >= options.min!, `${key} must be >= ${options.min}`) as any
    }

    if (options?.max !== undefined) {
      field = field.refine(val => val <= options.max!, `${key} must be <= ${options.max}`) as any
    }

    const fieldWithDefault = options?.default !== undefined ? field.default(String(options.default)) : field

    this.schema = this.schema.extend({ [key]: fieldWithDefault } as any) as any
    return this
  }

  /**
   * 添加布尔字段
   */
  addBoolean(key: string, defaultValue: boolean = false): EnvBuilder<T> {
    const field = z.string().transform(val => val === 'true' || val === '1').default(String(defaultValue))
    this.schema = this.schema.extend({ [key]: field } as any) as any
    return this
  }

  /**
   * 添加 URL 字段
   */
  addUrl(key: string, options?: { required?: boolean; default?: string }): EnvBuilder<T> {
    const field = options?.required
      ? z.string().url(`${key} must be a valid URL`)
      : z.string().url(`${key} must be a valid URL`).optional()

    const fieldWithDefault = options?.default ? field.default(options.default) : field

    this.schema = this.schema.extend({ [key]: fieldWithDefault } as any) as any
    return this
  }

  /**
   * 添加枚举字段
   */
  addEnum<V extends [string, ...string[]]>(key: string, values: V, defaultValue?: V[number]): EnvBuilder<T> {
    const field = defaultValue ? z.enum(values).default(defaultValue) : z.enum(values)
    this.schema = this.schema.extend({ [key]: field } as any) as any
    return this
  }

  /**
   * 构建 Schema
   */
  build(): z.ZodObject<T> {
    return this.schema
  }

  /**
   * 验证环境变量
   */
  validate(env: Record<string, any> = import.meta.env, throwOnError: boolean = true): z.infer<z.ZodObject<T>> {
    return validateEnv(this.schema, env, throwOnError)
  }
}

/**
 * 创建环境配置构建器
 */
export function createEnvBuilder<T extends z.ZodRawShape = {}>(
  baseSchema?: z.ZodObject<T>
): EnvBuilder<T> {
  return new EnvBuilder(baseSchema)
}

