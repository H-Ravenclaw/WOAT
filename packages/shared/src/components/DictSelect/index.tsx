/**
 * DictSelect - 字典选择组件
 * 基于字典类型自动加载选项的下拉选择框
 */

import React, { useMemo } from 'react'
import { Select, SelectProps, Spin } from 'antd'
import { useDict } from '../../hooks'
import type { DictSelectProps } from '../../types/components'

/**
 * DictSelect 组件（使用 React.memo 优化）
 * 
 * @example
 * ```tsx
 * // 基础用法
 * <DictSelect dictType="sys_status" placeholder="请选择状态" />
 * 
 * // 配合 Form 使用
 * <Form.Item name="status" label="状态">
 *   <DictSelect dictType="sys_status" />
 * </Form.Item>
 * 
 * // 自定义映射
 * <DictSelect 
 *   dictType="sys_status"
 *   valueField="code"  // 使用 code 而不是 value
 *   labelField="name"  // 使用 name 而不是 label
 * />
 * 
 * // 多选模式
 * <DictSelect 
 *   dictType="user_roles"
 *   mode="multiple"
 * />
 * 
 * // 禁用缓存
 * <DictSelect 
 *   dictType="realtime_data"
 *   useCache={false}
 * />
 * ```
 */
const DictSelectComponent: React.FC<DictSelectProps> = ({
  dictType,
  valueField = 'value',
  labelField = 'label',
  useCache = true,
  dictFilter,
  placeholder,
  ...selectProps
}) => {
  // 加载字典数据
  const { options: dictOptions, loading } = useDict(dictType, useCache)

  // 转换为 Select 需要的 options 格式
  const options = useMemo(() => {
    let items = dictOptions

    // 应用过滤器
    if (dictFilter) {
      items = items.filter(dictFilter)
    }

    // 转换格式（过滤掉无效数据）
    return items
      .filter(item => {
        const value = (item as any)[valueField] ?? item.value
        return value !== undefined && value !== null
      })
      .map(item => ({
        label: (item as any)[labelField] || item.label || '未命名',
        value: (item as any)[valueField] ?? item.value,
        disabled: item.status === 0, // status=0 表示禁用
      }))
  }, [dictOptions, valueField, labelField, dictFilter])

  return (
    <Select
      placeholder={placeholder || '请选择'}
      loading={loading}
      options={options}
      notFoundContent={loading ? <Spin size="small" /> : '暂无数据'}
      {...selectProps}
    />
  )
}

/**
 * DictSelect - 导出 memo 优化版本
 */
export const DictSelect = React.memo(DictSelectComponent)
DictSelect.displayName = 'DictSelect'

/**
 * 获取字典标签（同步方式，用于已加载的字典）
 */
export function getDictLabel(
  dictOptions: Array<{ label: string; value: any }>,
  value: any
): string {
  const item = dictOptions.find(opt => opt.value === value)
  return item?.label || String(value)
}

/**
 * 获取字典颜色（如果字典项包含 color 字段）
 */
export function getDictColor(
  dictOptions: Array<{ value: any; color?: string }>,
  value: any
): string | undefined {
  const item = dictOptions.find(opt => opt.value === value)
  return (item as any)?.color
}

