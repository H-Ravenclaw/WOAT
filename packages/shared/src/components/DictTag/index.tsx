/**
 * DictTag - 字典标签组件
 * 根据字典值显示对应的标签
 */

import React, { useMemo } from 'react'
import { Tag, TagProps } from 'antd'
import { useDict } from '../../hooks'
import type { DictTagProps } from '../../types/components'

/**
 * 预设的状态颜色映射
 */
const STATUS_COLOR_MAP: Record<string | number, string> = {
  // 数字状态
  0: 'default',
  1: 'success',
  2: 'processing',
  3: 'warning',
  4: 'error',
  // 字符串状态
  'enabled': 'success',
  'disabled': 'default',
  'pending': 'processing',
  'warning': 'warning',
  'error': 'error',
  'success': 'success',
  'info': 'blue',
}

/**
 * DictTag 组件（使用 React.memo 优化）
 * 
 * @example
 * ```tsx
 * // 基础用法
 * <DictTag dictType="sys_status" value={1} />
 * 
 * // 在表格中使用
 * {
 *   title: '状态',
 *   dataIndex: 'status',
 *   render: (status) => (
 *     <DictTag dictType="sys_status" value={status} />
 *   )
 * }
 * 
 * // 使用自定义颜色映射
 * <DictTag 
 *   dictType="order_status"
 *   value={orderStatus}
 *   colorMap={{
 *     1: 'blue',
 *     2: 'orange',
 *     3: 'green'
 *   }}
 * />
 * 
 * // 不使用缓存
 * <DictTag 
 *   dictType="realtime_status"
 *   value={status}
 *   useCache={false}
 * />
 * 
 * // 自定义字段映射
 * <DictTag 
 *   dictType="sys_status"
 *   value={1}
 *   valueField="code"
 *   labelField="name"
 *   colorField="tagColor"
 * />
 * ```
 */
const DictTagComponent: React.FC<DictTagProps> = ({
  dictType,
  value,
  valueField = 'value',
  labelField = 'label',
  colorField = 'color',
  useCache = true,
  colorMap,
  defaultLabel,
  defaultColor = 'default',
  ...tagProps
}) => {
  // 加载字典数据
  const { items: dictItems } = useDict(dictType, useCache)

  // 查找对应的字典项
  const dictItem = useMemo(() => {
    return dictItems.find(item => (item as any)[valueField] === value)
  }, [dictItems, value, valueField])

  // 确定显示的标签文本
  const label = useMemo(() => {
    if (!dictItem) {
      return defaultLabel || String(value)
    }
    return (dictItem as any)[labelField] || dictItem.label
  }, [dictItem, labelField, defaultLabel, value])

  // 确定标签颜色
  const color = useMemo(() => {
    // 1. 优先使用字典项中的颜色字段
    if (dictItem && (dictItem as any)[colorField]) {
      return (dictItem as any)[colorField]
    }

    // 2. 使用自定义颜色映射
    if (colorMap && value in colorMap) {
      return colorMap[value]
    }

    // 3. 使用预设的状态颜色映射
    if (value in STATUS_COLOR_MAP) {
      return STATUS_COLOR_MAP[value]
    }

    // 4. 使用默认颜色
    return defaultColor
  }, [dictItem, value, colorField, colorMap, defaultColor])

  return (
    <Tag color={color} {...tagProps}>
      {label}
    </Tag>
  )
}

/**
 * DictTag - 导出 memo 优化版本
 */
export const DictTag = React.memo(DictTagComponent, (prevProps, nextProps) => {
  return (
    prevProps.dictType === nextProps.dictType &&
    prevProps.value === nextProps.value &&
    prevProps.valueField === nextProps.valueField &&
    prevProps.labelField === nextProps.labelField &&
    prevProps.colorField === nextProps.colorField &&
    prevProps.useCache === nextProps.useCache &&
    prevProps.defaultLabel === nextProps.defaultLabel &&
    prevProps.defaultColor === nextProps.defaultColor
  )
})
DictTag.displayName = 'DictTag'

/**
 * DictTagGroup - 字典标签组
 * 用于显示多个字典值
 * 
 * @example
 * ```tsx
 * <DictTagGroup 
 *   dictType="user_roles"
 *   values={[1, 2, 3]}
 * />
 * ```
 */
export const DictTagGroup: React.FC<{
  dictType: string
  values: Array<string | number>
  valueField?: string
  labelField?: string
  colorField?: string
  useCache?: boolean
  colorMap?: Record<string | number, string>
  maxCount?: number
  tagProps?: TagProps
}> = ({
  dictType,
  values = [],
  maxCount,
  tagProps,
  ...dictTagProps
}) => {
  const displayValues = maxCount && values.length > maxCount
    ? values.slice(0, maxCount)
    : values

  const hasMore = maxCount && values.length > maxCount

  return (
    <span style={{ display: 'inline-flex', gap: '4px', flexWrap: 'wrap' }}>
      {displayValues.map((value, index) => (
        <DictTag
          key={`${value}-${index}`}
          dictType={dictType}
          value={value}
          {...dictTagProps}
          {...tagProps}
        />
      ))}
      {hasMore && (
        <Tag {...tagProps}>
          +{values.length - maxCount}
        </Tag>
      )}
    </span>
  )
}

