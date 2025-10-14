/**
 * MSW (Mock Service Worker) 工具函数
 * 用于在开发环境启用 API Mock
 */

import { config } from './config'

/**
 * 如果需要则启用 MSW
 * 
 * @param browserModuleLoader MSW browser 模块的动态导入函数
 * @returns Promise<void>
 */
export async function enableMswIfNeeded(
  browserModuleLoader?: () => Promise<{ worker: any }>
): Promise<void> {
  // 检查是否需要启用 MSW
  if (!config.dev.enableMsw) {
    console.log('ℹ️ MSW 未启用')
    return
  }

  // 只在开发环境启用
  if (typeof import.meta !== 'undefined' && !import.meta.env.DEV) {
    console.log('ℹ️ MSW 仅在开发环境启用')
    return
  }

  // 检查是否提供了模块加载器
  if (!browserModuleLoader) {
    console.warn('⚠️ 未提供 MSW browser 模块加载器，跳过 MSW 启动')
    return
  }

  try {
    console.log('🔄 正在启动 MSW...')
    
    // 动态导入 MSW worker
    const { worker } = await browserModuleLoader()
    
    // 启动 worker
    await worker.start({
      onUnhandledRequest: 'bypass', // 未处理的请求直接通过
    })
    
    console.log('✅ MSW 已启动')
  } catch (error) {
    console.error('❌ MSW 启动失败:', error)
  }
}

export default enableMswIfNeeded

