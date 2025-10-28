/**
 * 动态加载协议配置元数据
 * 用于动态渲染设备配置表单
 */

import { useState, useEffect } from 'react'
import { protocolApi } from '../services/api/modules/iot'
import type { FormFieldConfig } from '../types'

export interface ProtocolConfigField {
  field: string
  label: string
  type: 'string' | 'number' | 'select' | 'boolean'
  required?: boolean
  defaultValue?: any
  extra?: string
  placeholder?: string
  options?: Array<{ label: string; value: any }>
  [key: string]: any
}

export interface UseProtocolConfigOptions {
  productId?: string | number
  type?: 'gateway' | 'child'
  autoLoad?: boolean
}

/**
 * 将后端协议配置转换为FormFieldConfig格式
 */
function convertToFormFields(protocolConfig: ProtocolConfigField[]): FormFieldConfig[] {
  if (!protocolConfig || protocolConfig.length === 0) {
    return []
  }

  return protocolConfig.map(item => {
    const field: FormFieldConfig = {
      name: `config.${item.field}`,
      label: item.label,
      required: item.required,
      placeholder: item.placeholder,
      extra: item.extra,
      defaultValue: item.defaultValue
    }

    // 根据类型映射
    switch (item.type) {
      case 'string':
        field.type = 'input'
        break
      case 'number':
        field.type = 'number'
        break
      case 'select':
        field.type = 'select'
        field.options = item.options || []
        break
      case 'boolean':
        field.type = 'switch'
        break
      default:
        field.type = 'input'
    }

    // 添加验证规则
    if (item.required) {
      field.rules = [{ required: true, message: `请${field.type === 'select' ? '选择' : '输入'}${item.label}` }]
    }

    return field
  })
}

export function useProtocolConfig(options: UseProtocolConfigOptions = {}) {
  const { productId, type = 'gateway', autoLoad = true } = options
  const [protocolFields, setProtocolFields] = useState<FormFieldConfig[]>([])
  const [rawConfig, setRawConfig] = useState<ProtocolConfigField[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const loadProtocolConfig = async (pid?: string | number) => {
    const targetProductId = pid || productId
    
    if (!targetProductId) {
      setProtocolFields([])
      setRawConfig([])
      return []
    }

    setLoading(true)
    setError(null)
    
    try {
      const response = await protocolApi.getProtocolConfig({
        productId: targetProductId,
        type
      })
      
      const config = response.data || []
      setRawConfig(config)
      
      // 转换为表单字段格式
      const fields = convertToFormFields(config)
      setProtocolFields(fields)
      
      return fields
    } catch (err) {
      const error = err as Error
      setError(error)
      console.error('加载协议配置失败:', error)
      return []
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (productId) {
      loadProtocolConfig(productId)
    } else {
      // 如果没有productId，清空配置
      setProtocolFields([])
      setRawConfig([])
    }
  }, [productId, type])

  return {
    protocolFields,
    rawConfig,
    loading,
    error,
    reload: loadProtocolConfig,
    hasProtocolConfig: protocolFields.length > 0
  }
}

