/**
 * CrudSearch - 搜索表单组件
 * 负责渲染搜索表单，支持多种字段类型
 */

import React, { memo } from 'react'
import { Form, Input, Select, TreeSelect, DatePicker, Button, Space, Card } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import type { SearchFieldConfig } from '../../../types/form'
import type { FormInstance } from 'antd'

const { RangePicker } = DatePicker

export interface CrudSearchProps {
  /**
   * 搜索字段配置
   */
  fields: SearchFieldConfig[]
  
  /**
   * Form 实例
   */
  form: FormInstance
  
  /**
   * 搜索回调
   */
  onSearch: (values: any) => void
  
  /**
   * 重置回调
   */
  onReset: () => void
  
  /**
   * 是否显示卡片容器
   */
  showCard?: boolean
  
  /**
   * 自定义类名
   */
  className?: string
  
  /**
   * 自定义样式
   */
  style?: React.CSSProperties
}

/**
 * 渲染单个搜索字段
 */
const renderSearchField = (field: SearchFieldConfig) => {
  switch (field.type) {
    case 'input':
      return (
        <Form.Item key={field.name} name={field.name} label={field.label}>
          <Input placeholder={field.placeholder} style={{ width: 200 }} />
        </Form.Item>
      )
    
    case 'select':
      return (
        <Form.Item key={field.name} name={field.name} label={field.label}>
          <Select
            placeholder={field.placeholder}
            options={field.options}
            allowClear={field.allowClear !== false}
            mode={field.mode}
            style={{ width: 180 }}
          />
        </Form.Item>
      )
    
    case 'treeSelect':
      return (
        <Form.Item key={field.name} name={field.name} label={field.label}>
          <TreeSelect
            placeholder={field.placeholder}
            treeData={field.treeData || []}
            fieldNames={{
              label: field.labelField || 'label',
              value: field.valueField || 'value',
              children: 'children'
            }}
            allowClear
            treeDefaultExpandAll
            style={{ width: 200 }}
          />
        </Form.Item>
      )
    
    case 'date':
      return (
        <Form.Item key={field.name} name={field.name} label={field.label}>
          <DatePicker placeholder={field.placeholder} style={{ width: 200 }} />
        </Form.Item>
      )
    
    case 'dateRange':
      return (
        <Form.Item key={field.name} name={field.name} label={field.label}>
          <RangePicker placeholder={['开始日期', '结束日期']} style={{ width: 280 }} />
        </Form.Item>
      )
    
    default:
      return null
  }
}

/**
 * CrudSearch 组件
 */
export const CrudSearch = memo<CrudSearchProps>(({
  fields,
  form,
  onSearch,
  onReset,
  showCard = true,
  className,
  style
}) => {
  if (!fields.length) return null

  const searchForm = (
    <Form
      form={form}
      layout="inline"
      onFinish={onSearch}
      className={className}
      style={style}
    >
      {fields.map(renderSearchField)}
      <Form.Item>
        <Space>
          <Button type="primary" htmlType="submit" icon={<SearchOutlined />}>
            搜索
          </Button>
          <Button onClick={onReset}>
            重置
          </Button>
        </Space>
      </Form.Item>
    </Form>
  )

  if (!showCard) {
    return searchForm
  }

  return (
    <Card size="small" style={{ marginBottom: 16 }}>
      {searchForm}
    </Card>
  )
})

CrudSearch.displayName = 'CrudSearch'

