import React, { useEffect, useState } from 'react'
import { Space, Input, Select, TreeSelect, Radio, Button, DatePicker } from 'antd'
import { ReloadOutlined } from '@ant-design/icons'
import type { FilterConfig } from './types'

const { Search } = Input

interface FilterBarProps {
  config: FilterConfig
  values: Record<string, any>
  onChange: (key: string, value: any) => void
  onReset: () => void
  loading?: Record<string, boolean>
}

export const FilterBar: React.FC<FilterBarProps> = ({
  config,
  values,
  onChange,
  onReset,
  loading = {},
}) => {
  // 本地输入态：避免输入过程中触发查询，仅在搜索/清空时提交
  const [localValues, setLocalValues] = useState<Record<string, any>>({})

  useEffect(() => {
    setLocalValues({ ...values })
  }, [values])
  const renderFilter = (filter: any) => {
    const { key, type, label, options, treeData, placeholder } = filter

    switch (type) {
      case 'input':
        return (
          <Search
            key={key}
            placeholder={placeholder || `搜索${label}`}
            allowClear
            style={{ width: 240 }}
            value={localValues[key] ?? ''}
            onChange={(e) => {
              const v = e.target.value
              setLocalValues(prev => ({ ...prev, [key]: v }))
              // 清空时立即触发查询
              if (v === '') onChange(key, '')
            }}
            onSearch={(value) => onChange(key, value)}
          />
        )

      case 'select':
        return (
          <Select
            key={key}
            allowClear
            showSearch
            style={{ width: 240 }}
            placeholder={placeholder || `筛选${label}`}
            value={values[key] || undefined}
            onChange={(value) => onChange(key, value)}
            loading={loading[key]}
            filterOption={(input, option) => 
              ((option?.label ?? '') as string).toLowerCase().includes(input.toLowerCase())
            }
            options={options}
          />
        )

      case 'treeSelect':
        return (
          <TreeSelect
            key={key}
            allowClear
            showSearch
            style={{ width: 240 }}
            placeholder={placeholder || `筛选${label}`}
            treeDefaultExpandAll
            value={values[key] || undefined}
            onChange={(value) => onChange(key, value)}
            loading={loading[key]}
            treeData={treeData}
          />
        )

      default:
        return null
    }
  }

  return (
    <div style={{ 
      borderRadius: 12, 
      background: '#fcfcff', 
      padding: 24, 
      boxShadow: '0px 0px 4px 2px #dddddd' 
    }}>
      <Space direction="vertical" size="small">
        {/* 搜索字段 */}
        {config.searchFields && (
          <Space size="middle" wrap>
            {config.searchFields.map((field) => (
              <Search
                key={field}
                placeholder={`搜索${field}`}
                allowClear
                style={{ width: 240 }}
                value={localValues[field] ?? ''}
                onChange={(e) => {
                  const v = e.target.value
                  setLocalValues(prev => ({ ...prev, [field]: v }))
                  if (v === '') onChange(field, '')
                }}
                onSearch={(value) => onChange(field, value)}
              />
            ))}
          </Space>
        )}

        {/* 自定义筛选器 */}
        {config.customFilters && (
          <Space size="middle" wrap>
            {config.customFilters.map(renderFilter)}
          </Space>
        )}

        {/* 状态筛选 */}
        {config.statusOptions && (
          <Space size="middle" wrap>
            <span style={{ color: '#666', marginLeft: 8 }}>用户状态：</span>
            <Radio.Group
              value={values.status ?? ''}
              onChange={(e) => onChange('status', e.target.value)}
              optionType="button"
              buttonStyle="solid"
            >
              <Radio.Button value="">全部</Radio.Button>
              {config.statusOptions.map((option) => (
                <Radio.Button key={option.value} value={option.value}>
                  {option.label}
                </Radio.Button>
              ))}
            </Radio.Group>
            <Button 
              color="danger" 
              variant="text" 
              icon={<ReloadOutlined />} 
              onClick={onReset}
              style={{ marginLeft: "50px" }}
            >
              重置筛选
            </Button>
          </Space>
        )}
      </Space>
    </div>
  )
}
