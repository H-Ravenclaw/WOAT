/**
 * SmartCrudPage 组件 - 智能CRUD页面
 * 基于配置驱动的CRUD页面组件
 */

import React, { useState, useEffect } from 'react'
import './index.scss'
import { Table, Button, Space, Card, Input, Select, TreeSelect, Form, Modal, Popconfirm, message } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined, ReloadOutlined } from '@ant-design/icons'
import { useSmartCrud } from '../../hooks/useSmartCrud'
import { createModalTitle } from '../AdminPageWrapper'
import type { SmartCrudPageProps } from '../../types/components'
import type { BaseEntity } from '../../types/base'
import type { SearchFieldConfig, FormFieldConfig } from '../../types/form'

export function SmartCrudPage<T extends BaseEntity = any>(props: SmartCrudPageProps<T>) {
  const {
    title,
    endpoint,
    columns,
    searchFields = [],
    formFields = [],
    permissions = {},
    className,
    style,
    renderHeader,
    renderFooter,
    renderExtra,
    renderActions,
    customActionRender,
    crudOptions,
    actionColumnWidth = 180,
    rowKey = 'id',
    initialValues,
    onModalClose,
    triggerCreate,
    api,
    ...restProps
  } = props

  // 状态管理
  const [searchForm] = Form.useForm()
  const [editForm] = Form.useForm()
  const [modalVisible, setModalVisible] = useState(false)
  const [editingRecord, setEditingRecord] = useState<T | null>(null)

  // CRUD Hook
  const crud = useSmartCrud<T>({
    endpoint,
    initialPageSize: 10,
    autoLoad: true,
    api,
    ...crudOptions
  })

  // 监听外部触发新增
  useEffect(() => {
    if (triggerCreate && triggerCreate > 0) {
      handleEdit()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [triggerCreate])


  // 搜索处理
  const handleSearch = (values: any) => {
    crud.search(values)
  }

  // 重置搜索
  const handleReset = () => {
    searchForm.resetFields()
    crud.search({})
  }

  // 创建/编辑
  const handleEdit = (record?: T) => {
    setEditingRecord(record || null)
    if (!record) {
      editForm.resetFields()
      // 应用初始值（用于添加子项等场景）
      if (initialValues) {
        editForm.setFieldsValue(initialValues)
      }
    }
    setModalVisible(true)
  }

  // 保存
  const handleSave = async () => {
    try {
      const values = await editForm.validateFields()
      if (editingRecord) {
        // 编辑时合并原始记录，确保所有字段都被保留
        const updateData = { ...editingRecord, ...values }
        await crud.update(editingRecord.id, updateData)
        // message 已在 useSmartCrud 中显示，避免重复
      } else {
        await crud.create(values)
        // message 已在 useSmartCrud 中显示，避免重复
      }
      setModalVisible(false)
      setEditingRecord(null)
      editForm.resetFields()
      onModalClose?.()
    } catch (error) {
      console.error('保存失败:', error)
    }
  }

  // 删除
  const handleDelete = async (id: React.Key) => {
    try {
      await crud.remove(String(id))
      message.success('删除成功')
    } catch (error) {
      console.error('删除失败:', error)
    }
  }

  // 渲染搜索表单
  const renderSearchForm = () => {
    if (!searchFields.length) return null

    return (
      <Card size="small" style={{ marginBottom: 16 }}>
        <Form
          form={searchForm}
          layout="inline"
          onFinish={handleSearch}
        >
          {searchFields.map((field: SearchFieldConfig) => {
            if (field.type === 'input') {
              return (
                <Form.Item key={field.name} name={field.name} label={field.label}>
                  <Input placeholder={field.placeholder} />
                </Form.Item>
              )
            }
            if (field.type === 'select') {
              return (
                <Form.Item key={field.name} name={field.name} label={field.label}>
                  <Select
                    placeholder={field.placeholder}
                    options={field.options}
                    allowClear
                    style={{ width: 150 }}
                  />
                </Form.Item>
              )
            }
            if (field.type === 'treeSelect') {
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
            }
            return null
          })}
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" icon={<SearchOutlined />}>
                搜索
              </Button>
              <Button onClick={handleReset}>
                重置
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    )
  }

  // 渲染表单字段
  const renderFormField = (field: any) => {
    // 判断字段是否应该禁用
    const isDisabled = field.disabled || (editingRecord && field.disabledOnEdit)
    
    if (field.type === 'textarea') {
      return <Input.TextArea rows={4} placeholder={field.placeholder} disabled={isDisabled} />
    }
    if (field.type === 'number') {
      return <Input type="number" placeholder={field.placeholder} disabled={isDisabled} />
    }
    if (field.type === 'select') {
      return (
        <Select
          placeholder={field.placeholder}
          options={field.options}
          allowClear
          disabled={isDisabled}
        />
      )
    }
    if (field.type === 'treeSelect') {
      return (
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
          disabled={isDisabled}
        />
      )
    }
    return <Input placeholder={field.placeholder} disabled={isDisabled} />
  }

  // 默认操作列
  const actionColumn = {
    title: '操作',
    key: 'actions',
    width: actionColumnWidth,
    align: 'center' as const,
    render: (text: any, record: T) => {
      // 优先使用 customActionRender
      if (customActionRender) {
        return customActionRender(record, { onEdit: handleEdit })
      }
      
      // 其次使用 renderActions
      if (renderActions) {
        return renderActions(record, { onEdit: handleEdit })
      }
      
      // 默认操作按钮
      return (
        <Space size="small" className="smart-crud-page__actions">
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
              onConfirm={() => handleDelete(record.id)}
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

  // 表格列配置
  const tableColumns = [...columns]
  // 只要有自定义操作或有编辑/删除权限，就显示操作列
  if (customActionRender || renderActions || permissions.update || permissions.delete) {
    tableColumns.push(actionColumn)
  }

  return (
    <div className={`smart-crud-page ${className || ''}`} style={style}>
      {renderHeader && renderHeader()}
      
      {/* 搜索表单 */}
      <div className="smart-crud-page__search">
        {renderSearchForm()}
      </div>

      {/* 数据表格 */}
      <div className="smart-crud-page__table">
        <Table
        rowKey={typeof rowKey === 'string' ? rowKey : 'id'}
        columns={tableColumns}
        dataSource={crud.data}
        loading={crud.loading}
        pagination={{
          current: crud.current,
          pageSize: crud.size,
          total: crud.total,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total, range) => `共 ${total} 条，当前 ${range[0]}-${range[1]} 条`,
          onChange: crud.changePage,
          onShowSizeChange: (current, size) => crud.changePage(current, size)
        }}
        {...restProps}
        />
      </div>

      {/* 编辑模态框 */}
      <Modal
        title={createModalTitle(editingRecord ? '编辑' : '新增', 'barchart')}
        open={modalVisible}
        onOk={handleSave}
        onCancel={() => {
          setModalVisible(false)
          setEditingRecord(null)
          editForm.resetFields()
          onModalClose?.()
        }}
        confirmLoading={crud.loading}
        destroyOnHidden
        width={600}
        afterOpenChange={(open) => {
          if (open && editingRecord) {
            // Modal 打开后立即填充数据
            editForm.setFieldsValue(editingRecord)
          }
        }}
      >
        <Form
          form={editForm}
          layout="vertical"
          preserve={false}
        >
          {formFields.map(field => (
            <Form.Item
              key={field.name}
              name={field.name}
              label={field.label}
              rules={field.rules}
              required={field.required}
            >
              {renderFormField(field)}
            </Form.Item>
          ))}
        </Form>
      </Modal>

      {renderFooter && renderFooter()}
    </div>
  )
}

export default SmartCrudPage
