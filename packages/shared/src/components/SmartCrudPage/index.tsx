/**
 * SmartCrudPage 组件 - 智能CRUD页面
 * 基于配置驱动的CRUD页面组件
 * 
 * 功能：
 * - 搜索表单（支持多种字段类型）
 * - 数据表格（分页、排序）
 * - 新增/编辑表单（模态框）
 * - 批量操作（批量删除等）
 * - 工具栏（新增、刷新、导出等）
 * - 权限控制（基于 permissions 配置）
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react'
import './index.scss'
import { 
  Table, 
  Button, 
  Space, 
  Card, 
  Input, 
  Select, 
  TreeSelect, 
  DatePicker, 
  Form, 
  Modal, 
  Popconfirm, 
  message,
  Tooltip,
  Divider
} from 'antd'
import { 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  SearchOutlined, 
  ReloadOutlined, 
  ExportOutlined, 
  DownloadOutlined 
} from '@ant-design/icons'
import { useSmartCrud } from '../../hooks/useSmartCrud'
import { createModalTitle } from '../AdminPageWrapper'
import type { SmartCrudPageProps } from '../../types/components'
import type { BaseEntity } from '../../types/base'
import type { SearchFieldConfig, FormFieldConfig } from '../../types/form'
import type { TableRowSelection } from 'antd/es/table/interface'
import type { SelectProps } from 'antd'

const { RangePicker } = DatePicker

/**
 * SmartCrudPage 组件（已使用 React.memo 优化）
 */
function SmartCrudPageComponent<T extends BaseEntity = any>(props: SmartCrudPageProps<T>) {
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
    enableBatchOperations = false, // 是否启用批量操作
    enableExport = false, // 是否启用导出
    onExport, // 自定义导出函数
    toolbar = true, // 是否显示工具栏
    ...restProps
  } = props

  // 状态管理
  const [searchForm] = Form.useForm()
  const [editForm] = Form.useForm()
  const [modalVisible, setModalVisible] = useState(false)
  const [editingRecord, setEditingRecord] = useState<T | null>(null)
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])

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


  // 搜索处理（使用 useCallback 优化）
  const handleSearch = useCallback((values: any) => {
    crud.search(values)
  }, [crud])

  // 重置搜索
  const handleReset = useCallback(() => {
    searchForm.resetFields()
    crud.search({})
  }, [searchForm, crud])

  // 刷新数据
  const handleRefresh = useCallback(() => {
    crud.refresh()
  }, [crud])

  // 创建/编辑
  const handleEdit = useCallback((record?: T) => {
    setEditingRecord(record || null)
    if (!record) {
      editForm.resetFields()
      // 应用初始值（用于添加子项等场景）
      if (initialValues) {
        editForm.setFieldsValue(initialValues)
      }
    }
    setModalVisible(true)
  }, [editForm, initialValues])

  // 保存
  const handleSave = useCallback(async () => {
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
  }, [editForm, editingRecord, crud, onModalClose])

  // 关闭模态框
  const handleModalCancel = useCallback(() => {
    setModalVisible(false)
    setEditingRecord(null)
    editForm.resetFields()
    onModalClose?.()
  }, [editForm, onModalClose])

  // 删除单条记录
  const handleDelete = useCallback(async (id: React.Key) => {
    try {
      await crud.remove(String(id))
      message.success('删除成功')
      setSelectedRowKeys([])
    } catch (error) {
      console.error('删除失败:', error)
    }
  }, [crud])

  // 批量删除
  const handleBatchDelete = useCallback(async () => {
    if (selectedRowKeys.length === 0) {
      message.warning('请先选择要删除的记录')
      return
    }

    try {
      await Promise.all(selectedRowKeys.map(key => crud.remove(String(key))))
      message.success(`成功删除 ${selectedRowKeys.length} 条记录`)
      setSelectedRowKeys([])
      crud.refresh()
    } catch (error) {
      message.error('批量删除失败')
      console.error('批量删除失败:', error)
    }
  }, [selectedRowKeys, crud])

  // 导出数据
  const handleExport = useCallback(async () => {
    if (onExport) {
      await onExport(crud.data, searchForm.getFieldsValue())
    } else {
      message.info('导出功能需要配置 onExport 回调')
    }
  }, [onExport, crud.data, searchForm])

  // 渲染搜索表单（使用 useMemo 优化）
  const renderSearchForm = useMemo(() => {
    if (!searchFields.length) return null

    return (
      <Card size="small" style={{ marginBottom: 16 }}>
        <Form
          form={searchForm}
          layout="inline"
          onFinish={handleSearch}
        >
          {searchFields.map((field: SearchFieldConfig) => {
            // Input 输入框
            if (field.type === 'input') {
              return (
                <Form.Item key={field.name} name={field.name} label={field.label}>
                  <Input placeholder={field.placeholder} style={{ width: field.width ?? 200 }} />
                </Form.Item>
              )
            }
            // Select 下拉选择
            if (field.type === 'select') {
              return (
                <Form.Item key={field.name} name={field.name} label={field.label}>
                  <Select
                    placeholder={field.placeholder}
                    options={field.options}
                    allowClear={field.allowClear !== false}
                    mode={field.mode as SelectProps['mode']}
                    style={{ width: field.width ?? 180 }}
                  />
                </Form.Item>
              )
            }
            // TreeSelect 树形选择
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
                    style={{ width: field.width ?? 200 }}
                  />
                </Form.Item>
              )
            }
            // DatePicker 日期选择
            if (field.type === 'date') {
              return (
                <Form.Item key={field.name} name={field.name} label={field.label}>
                  <DatePicker placeholder={field.placeholder} style={{ width: 200 }} />
                </Form.Item>
              )
            }
            // RangePicker 日期范围选择
            if (field.type === 'dateRange') {
              return (
                <Form.Item key={field.name} name={field.name} label={field.label}>
                  <RangePicker placeholder={['开始日期', '结束日期']} style={{ width: 280 }} />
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
  }, [searchFields, searchForm, handleSearch, handleReset])

  // 渲染工具栏
  const renderToolbar = useMemo(() => {
    if (!toolbar) return null

    return (
      <Card size="small" style={{ marginBottom: 16 }} className="smart-crud-page__toolbar">
        <div className="smart-crud-page__toolbar-content">
          {/* 左侧操作按钮 */}
          <Space className="smart-crud-page__toolbar-left">
            {permissions.create && (
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => handleEdit()}
              >
                新增
              </Button>
            )}
            {enableBatchOperations && (
              <Popconfirm
                title={`确定要删除选中的 ${selectedRowKeys.length} 条记录吗？`}
                onConfirm={handleBatchDelete}
                disabled={selectedRowKeys.length === 0}
                okText="确定"
                cancelText="取消"
              >
                <Button
                  danger
                  icon={<DeleteOutlined />}
                  disabled={selectedRowKeys.length === 0}
                >
                  批量删除 {selectedRowKeys.length > 0 && `(${selectedRowKeys.length})`}
                </Button>
              </Popconfirm>
            )}
          </Space>

          {/* 右侧工具按钮 */}
          <Space className="smart-crud-page__toolbar-right">
            <Button
              icon={<ReloadOutlined />}
              onClick={handleRefresh}
            >
              刷新
            </Button>
            {enableExport && (
              <Button
                icon={<ExportOutlined />}
                onClick={handleExport}
                disabled={crud.data.length === 0}
              >
                导出
              </Button>
            )}
            {renderExtra && renderExtra()}
          </Space>
        </div>
      </Card>
    )
  }, [
    toolbar,
    permissions,
    enableBatchOperations,
    enableExport,
    selectedRowKeys,
    handleEdit,
    handleBatchDelete,
    handleRefresh,
    handleExport,
    renderExtra,
    crud.data.length
  ])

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
    if (field.type === 'custom' && field.render) {
      return field.render(field, editForm)
    }
    if (field.type === 'hidden') {
      return <Input type="hidden" />
    }
    return <Input placeholder={field.placeholder} disabled={isDisabled} />
  }

  // 默认操作列（使用 useMemo 优化）
  const actionColumn = useMemo(() => ({
    title: '操作',
    key: 'actions',
    width: actionColumnWidth,
    align: 'center' as const,
    fixed: 'right' as const,
    render: (text: any, record: T) => {
      // 优先使用 customActionRender
      if (customActionRender) {
        return customActionRender(record, { onEdit: handleEdit, onDelete: handleDelete })
      }
      
      // 其次使用 renderActions
      if (renderActions) {
        return renderActions(record, { onEdit: handleEdit, onDelete: handleDelete })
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
  }), [actionColumnWidth, customActionRender, renderActions, permissions, handleEdit, handleDelete])

  // 表格列配置（使用 useMemo 优化）
  const tableColumns = useMemo(() => {
    const cols = [...columns]
    // 只要有自定义操作或有编辑/删除权限，就显示操作列
    if (customActionRender || renderActions || permissions.update || permissions.delete) {
      cols.push(actionColumn)
    }
    return cols
  }, [columns, customActionRender, renderActions, permissions, actionColumn])

  // 表格行选择配置
  const rowSelection: TableRowSelection<T> | undefined = useMemo(() => {
    if (!enableBatchOperations) return undefined

    return {
      selectedRowKeys,
      onChange: (keys: React.Key[]) => setSelectedRowKeys(keys),
      preserveSelectedRowKeys: true,
    }
  }, [enableBatchOperations, selectedRowKeys])

  return (
    <div className={`smart-crud-page ${className || ''}`} style={style}>
      {renderHeader && renderHeader()}
      
      {/* 工具栏 */}
      {renderToolbar}
      
      {/* 搜索表单 */}
      <div className="smart-crud-page__search">
        {renderSearchForm}
      </div>

      {/* 数据表格 */}
      <div className="smart-crud-page__table">
        <Card size="small">
          <Table<T>
            rowKey={typeof rowKey === 'string' ? rowKey : 'id'}
            columns={tableColumns}
            dataSource={crud.data}
            loading={crud.loading}
            rowSelection={rowSelection}
            pagination={{
              current: crud.current,
              pageSize: crud.size,
              total: crud.total,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total, range) => `共 ${total} 条，当前 ${range[0]}-${range[1]} 条`,
              onChange: crud.changePage,
              onShowSizeChange: (current, size) => crud.changePage(current, size),
              pageSizeOptions: ['10', '20', '50', '100']
            }}
            scroll={{ x: 'max-content' }}
            {...restProps}
          />
        </Card>
      </div>

      {/* 编辑模态框 */}
      <Modal
        title={createModalTitle(editingRecord ? '编辑' : '新增', 'barchart')}
        open={modalVisible}
        onOk={handleSave}
        onCancel={handleModalCancel}
        confirmLoading={crud.loading}
        width={600}
        afterClose={() => editForm.resetFields()}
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
              hidden={field.type === 'hidden'}
              initialValue={field.initialValue}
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

/**
 * 导出 memo 优化版本的 SmartCrudPage
 * 避免不必要的重渲染
 */
const MemoizedSmartCrudPage = React.memo(SmartCrudPageComponent) as typeof SmartCrudPageComponent & { displayName?: string }
MemoizedSmartCrudPage.displayName = 'SmartCrudPage'
export const SmartCrudPage = MemoizedSmartCrudPage

export default SmartCrudPage
