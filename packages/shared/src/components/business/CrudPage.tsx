/**
 * CRUD页面组件
 * 设计模式：模板方法模式 - 定义页面结构，具体配置由props决定
 */

import React, { useState, useEffect } from 'react'
import { Card, Table, Button, Form, Modal, Input, Select, Space, Popconfirm, TreeSelect } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined, ReloadOutlined, MoreOutlined, UserOutlined, DeploymentUnitOutlined } from '@ant-design/icons'
import { apiClient } from '../../services'
import type { ColumnsType } from 'antd/es/table'
import type { Key } from 'antd/es/table/interface'
import type {
  BaseEntity,
  TableColumn,
  FormFieldConfig,
  SearchFieldConfig,
  CrudPermissions
} from '../../types'
import { useCrud, type UseCrudOptions } from '../../hooks/useCrud'

const { TextArea } = Input

// ===================================
// 组件Props接口
// ===================================

export interface CrudPageProps<T extends BaseEntity = any> {
  title: string
  endpoint: string
  columns: TableColumn<T>[]
  searchFields?: SearchFieldConfig[]
  formFields?: FormFieldConfig[]
  permissions?: CrudPermissions
  crudOptions?: Partial<UseCrudOptions<T>>  // 👈 新增：CRUD配置选项
  customActionRender?: (record: T, actions: { onEdit: (record: T) => void, onDelete: (record: T) => void }) => React.ReactNode // 👈 新增：自定义操作列渲染
}

// ===================================
// 数据加载Hook
// ===================================

const useRemoteData = (url?: string, labelField?: string, valueField?: string) => {
  const [options, setOptions] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!url) return

    const loadData = async () => {
      setLoading(true)
      try {
        const response = await apiClient.get(url)
        let data = response.data || []
        
        // 如果response.data直接是数组，使用它；如果是对象且有records字段，使用records
        if (!Array.isArray(data) && data.records) {
          data = data.records
        }
        
        console.log(`[RemoteData] Loading data from ${url}:`, data)
        
        // 简化数据转换逻辑
        const formattedOptions = Array.isArray(data) ? data
          .map((item) => {
            if (!item || typeof item !== 'object') {
              return null
            }
            
            // 简化字段映射
            const label = labelField ? item[labelField] : (item.name || item.title || item.label)
            const value = valueField ? item[valueField] : (item.id || item.name)
            
            // 基本验证
            if (!label || (value === undefined || value === null)) {
              console.warn(`[RemoteData] Skipping invalid item:`, item)
              return null
            }
            
            const option = {
              label: String(label),
              value: value,
              title: String(label),
              key: String(value),
              ...item
            }
            
            // 处理树形结构
            if (item.children && Array.isArray(item.children)) {
              option.children = item.children
                .map((child: any) => {
                  if (!child || typeof child !== 'object') return null
                  
                  const childLabel = labelField ? child[labelField] : (child.name || child.title || child.label)
                  const childValue = valueField ? child[valueField] : (child.id || child.name)
                  
                  if (!childLabel || (childValue === undefined || childValue === null)) {
                    return null
                  }
                  
                  return {
                    label: String(childLabel),
                    value: childValue,
                    title: String(childLabel), 
                    key: String(childValue),
                    ...child
                  }
                })
                .filter(Boolean)
            }
            
            return option
          })
          .filter(Boolean) // 过滤掉null值
          : []
        
        console.log(`[RemoteData] Formatted options for ${url}:`, formattedOptions)
        setOptions(formattedOptions)
      } catch (error) {
        console.error(`[RemoteData] Failed to load data from ${url}:`, error)
        setOptions([])
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [url, labelField, valueField])

  return { options, loading }
}

// ===================================
// 远程数据组件
// ===================================

const RemoteSelect: React.FC<{field: FormFieldConfig, value: any, onChange: (value: any) => void}> = 
  ({ field, value, onChange }) => {
    const { options, loading } = useRemoteData(field.url, field.labelField, field.valueField)
    
    // 优先使用远程数据，如果没有则使用配置的选项，最后使用空数组
    const finalOptions = field.url 
      ? (options.length > 0 ? options : field.options || [])
      : field.options || []
    
    return (
      <Select
        placeholder={field.placeholder || '请选择'}
        disabled={field.disabled}
        value={value}
        onChange={onChange}
        options={finalOptions}
        loading={Boolean(loading && field.url)}
        showSearch
        filterOption={(input, option) =>
          (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
        }
        notFoundContent={loading ? '加载中...' : '暂无数据'}
        allowClear
      />
    )
  }

const RemoteTreeSelect: React.FC<{field: FormFieldConfig, value: any, onChange: (value: any) => void}> = 
  ({ field, value, onChange }) => {
    const { options, loading } = useRemoteData(field.url, field.labelField, field.valueField)
    
    // 优先使用远程数据，如果没有则使用配置的选项，最后使用空数组
    const finalTreeData = field.url 
      ? (options.length > 0 ? options : field.options || [])
      : field.options || []
    
    return (
      <TreeSelect
        placeholder={field.placeholder || '请选择'}
        disabled={field.disabled}
        value={value}
        onChange={onChange}
        treeData={finalTreeData}
        showSearch
        loading={Boolean(loading && field.url)}
        treeNodeFilterProp="title"
        treeNodeLabelProp="title"
        allowClear
        styles={{
          popup: {
            root: { maxHeight: 400, overflow: 'auto' }
          }
        }}
        notFoundContent={loading ? '加载中...' : '暂无数据'}
        treeDefaultExpandAll
        style={{ width: '100%' }}
      />
    )
  }

// ===================================
// 表单字段渲染器 (工厂模式)
// ===================================

const FormFieldFactory = {
  createField: (field: FormFieldConfig, value: any, onChange: (value: any) => void) => {
    const commonProps = {
      placeholder: field.placeholder,
      disabled: field.disabled,
      value,
      onChange: (e: any) => onChange(e.target?.value ?? e)
    }

    switch (field.type) {
      case 'textarea':
        return <TextArea {...commonProps} rows={4} />
      case 'number':
        return <Input type="number" {...commonProps} />
      case 'password':
        return <Input.Password {...commonProps} />
      case 'select':
        return <RemoteSelect field={field} value={value} onChange={onChange} />
      case 'treeSelect':
        return <RemoteTreeSelect field={field} value={value} onChange={onChange} />
      case 'radio':
        return (
          <Select
            {...commonProps}
            options={field.options}
            onChange={onChange}
          />
        )
      default:
        return <Input {...commonProps} />
    }
  }
}

// ===================================
// 主组件实现
// ===================================

export function CrudPage<T extends BaseEntity = any>(props: CrudPageProps<T>): JSX.Element {
  const {
    title,
    endpoint,
    columns = [],
    searchFields = [],
    formFields = [],
    permissions = { create: true, read: true, update: true, delete: true },
    crudOptions = {},
    customActionRender
  } = props

  // ===================================
  // Hooks
  // ===================================

  const crud = useCrud<T>({ 
    endpoint, 
    ...crudOptions  // 👈 传入CRUD配置选项
  })
  const [form] = Form.useForm()
  const [searchForm] = Form.useForm()

  // ===================================
  // 状态管理
  // ===================================

  const [modalVisible, setModalVisible] = useState(false)
  const [currentRecord, setCurrentRecord] = useState<T | null>(null)

  // ===================================
  // 事件处理
  // ===================================

  const handleCreate = () => {
    setCurrentRecord(null)
    form.resetFields()
    setModalVisible(true)
  }

  const handleEdit = (record: T) => {
    setCurrentRecord(record)
    form.setFieldsValue(record)
    setModalVisible(true)
  }

  const handleDelete = async (record: T) => {
    await crud.remove(record.id)
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      
      if (currentRecord) {
        await crud.update(currentRecord.id, values)
      } else {
        await crud.create(values)
      }
      
      setModalVisible(false)
    } catch (error) {
      console.error('Submit error:', error)
    }
  }

  const handleSearch = (values: any) => {
    crud.search(values)
  }

  const handleResetSearch = () => {
    searchForm.resetFields()
    crud.search({})
  }


  // ===================================
  // 表格列配置 (适配器模式 - 适配Antd Table格式)
  // ===================================

  const tableColumns: ColumnsType<T> = [
    ...columns.map(col => ({
      key: col.key,
      title: col.title,
      dataIndex: col.dataIndex as any,
      width: col.width,
      align: col.align,
      sorter: col.sorter,
      ellipsis: col.ellipsis,
      render: col.render
    })),
    {
      key: 'action',
      title: '操作',
      width: 200,
      align: 'center' as const,
      render: (_, record: T) => {
        // 如果有自定义操作渲染，使用自定义渲染
        if (customActionRender) {
          return customActionRender(record, {
            onEdit: handleEdit,
            onDelete: handleDelete
          })
        }
        
        // 否则使用默认渲染
        return (
          <Space>
            {permissions.update && (
              <Button
                type="link"
                size="small"
                icon={<EditOutlined />}
                onClick={() => handleEdit(record)}
              >
                编辑
              </Button>
            )}
            {permissions.delete && (
              <Popconfirm
                title="确定要删除这条记录吗？"
                onConfirm={() => handleDelete(record)}
                okText="确定"
                cancelText="取消"
              >
                <Button
                  type="link"
                  size="small"
                  danger
                  icon={<DeleteOutlined />}
                >
                  删除
                </Button>
              </Popconfirm>
            )}
          </Space>
        )
      }
    }
  ]

  // ===================================
  // 渲染搜索表单
  // ===================================

  const renderSearchForm = () => {
    if (!searchFields.length) return null

    return (
      <Card className="premium-ui">
        <Form
          className="search-form"
          form={searchForm}
          layout="inline"
          onFinish={handleSearch}
        >
          {searchFields.map(field => (
            <Form.Item
              key={field.name}
              name={field.name}
              label={field.label}
            >
              {FormFieldFactory.createField(field, undefined, () => {})}
            </Form.Item>
          ))}
          
          <Form.Item>
            <div className="search-actions">
              <Button
                className="search-btn"
                type="primary"
                htmlType="submit"
                icon={<SearchOutlined />}
              >
                搜索
              </Button>
              <Button 
                className="reset-btn"
                onClick={handleResetSearch}
              >
                重置
              </Button>
            </div>
          </Form.Item>
        </Form>
      </Card>
    )
  }

  // ===================================
  // 渲染表单弹窗
  // ===================================

  const renderFormModal = () => {
    if (!formFields.length) return null

    return (
      <Modal
        className="crud-form-modal"
        title={currentRecord ? `编辑${title.replace('管理', '')}` : `新增${title.replace('管理', '')}`}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        confirmLoading={crud.loading}
        width={600}
        destroyOnHidden
      >
        <Form
          form={form}
          layout="vertical"
        >
          {formFields.map(field => (
            <Form.Item
              key={field.name}
              name={field.name}
              label={field.label}
              rules={field.rules}
            >
              {FormFieldFactory.createField(field, undefined, () => {})}
            </Form.Item>
          ))}
        </Form>
      </Modal>
    )
  }

  // ===================================
  // 主模板渲染 (模板方法模式)
  // ===================================

  return (
    <div className="crud-page">
      {/* 搜索表单区域 */}
      {searchFields.length > 0 && (
        <div className="search-section">
          {renderSearchForm()}
        </div>
      )}

      {/* 表格操作栏 */}
      <div className="table-actions">
        {/* 左侧新增按钮 */}
        <div className="left-actions">
          {permissions.create && (
            <Button
              className="action-btn primary"
              icon={<PlusOutlined />}
              onClick={handleCreate}
            >
              新增{title.replace('管理', '')}
            </Button>
          )}
        </div>
        
        {/* 右侧信息和操作 */}
        <div className="right-actions">
          <Button
            className="action-btn secondary"
            icon={<ReloadOutlined />}
            onClick={() => crud.refresh()}
            loading={crud.loading}
          >
            刷新
          </Button>
          
          <div className="data-count">
            {crud.loading ? '加载中...' : `共 ${crud.total} 条数据`}
          </div>
        </div>
      </div>

      {/* 数据表格区域 */}
      <div className="table-section">
        <Card className="premium-ui">
          <Table<T>
            rowKey="id"
            columns={tableColumns}
            dataSource={crud.data}
            loading={crud.loading}
            pagination={{
              current: crud.current,
              pageSize: crud.size,
              total: crud.total,
              onChange: crud.changePage,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total, range) => 
                `共 ${total} 条记录，第 ${range[0]}-${range[1]} 条`,
              pageSizeOptions: ['10', '20', '50', '100'],
              showLessItems: true
            }}
          />
        </Card>
      </div>

      {/* 表单弹窗区域 */}
      {renderFormModal()}
    </div>
  )
}

export default CrudPage

