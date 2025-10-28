/**
 * 动态加载产品列表选项
 * 用于下拉框等组件
 */

import { useState, useEffect } from 'react'
import { productApi } from '../services/api/modules/iot'

export interface ProductOption {
  label: string
  value: string | number
  deviceType?: string
  [key: string]: any
}

export interface UseProductOptionsOptions {
  deviceType?: 'Gateway' | 'Child' | 'Direct' // 过滤设备类型
  autoLoad?: boolean // 是否自动加载，默认 true
}

export function useProductOptions(options: UseProductOptionsOptions = {}) {
  const { deviceType, autoLoad = true } = options
  const [productOptions, setProductOptions] = useState<ProductOption[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const loadProducts = async () => {
    setLoading(true)
    setError(null)
    
    try {
      // 使用 listByType API，直接传递 deviceType 参数给后端
      const response = await productApi.listByType(deviceType)
      const products = response.data || []
      
      // 转换为选项格式（过滤掉无效数据）
      const options: ProductOption[] = products
        .filter((product: any) => product.id !== undefined && product.id !== null)
        .map((product: any) => ({
          label: product.name || `产品-${product.id}`,
          value: String(product.id), // 确保 ID 是字符串
          deviceType: product.deviceType,
          code: product.code,
          ...product
        }))
      
      setProductOptions(options)
      return options
    } catch (err) {
      const error = err as Error
      setError(error)
      console.error('[useProductOptions] 加载产品列表失败:', error)
      return []
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (autoLoad) {
      loadProducts()
    }
  }, [deviceType, autoLoad])

  return {
    productOptions,
    loading,
    error,
    reload: loadProducts
  }
}

