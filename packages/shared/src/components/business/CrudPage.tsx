/**
 * CRUD页面组件
 * 设计模式：模板方法模式 - 定义页面结构，具体配置由props决定
 */

import React, { useState } from 'react'
import { Card, Table, Button, Form, Modal, Input, Select, Space, Popconfirm } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined, ReloadOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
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
        return (
          <Select
            {...commonProps}
            options={field.options}
            onChange={onChange}
          />
        )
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
    crudOptions = {}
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
    // 👈 添加空白列匹配装饰条空间
    {
      key: '_spacer',
      title: '',
      width: 4,
      className: 'spacer-column',
      render: () => null
    },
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
      width: 150,
      align: 'center' as const,
      render: (_, record: T) => (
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
        destroyOnClose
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
          {/* 卡片状态指示器 */}
          <div className="card-status-indicator"></div>
          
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

