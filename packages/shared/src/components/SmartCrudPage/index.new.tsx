/**
 * SmartCrudPage 组件 - 重构版（组合式架构）
 * 使用核心组件组合而成，保持向后兼容
 */

import React, { useState, useEffect, useCallback } from 'react'
import { Form, message } from 'antd'
import { useSmartCrud } from '../../hooks/useSmartCrud'
import { CrudSearch, CrudToolbar, CrudTable, CrudForm } from './core'
import type { SmartCrudPageProps } from '../../types/components'
import type { BaseEntity } from '../../types/base'
import './index.scss'

/**
 * SmartCrudPage 组件
 */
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
    enableBatchOperations = false,
    enableExport = false,
    onExport,
    toolbar = true,
    ...restProps
  } = props

  // 表单实例
  const [searchForm] = Form.useForm()
  const [editForm] = Form.useForm()

  // 状态管理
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

  // ========================================
  // 事件处理
  // ========================================

  /**
   * 搜索处理
   */
  const handleSearch = useCallback((values: any) => {
    crud.search(values)
  }, [crud])

  /**
   * 重置搜索
   */
  const handleReset = useCallback(() => {
    searchForm.resetFields()
    crud.search({})
  }, [searchForm, crud])

  /**
   * 刷新数据
   */
  const handleRefresh = useCallback(() => {
    crud.refresh()
  }, [crud])

  /**
   * 打开新增/编辑模态框
   */
  const handleEdit = useCallback((record?: T) => {
    setEditingRecord(record || null)
    if (!record) {
      editForm.resetFields()
      if (initialValues) {
        editForm.setFieldsValue(initialValues)
      }
    } else {
      editForm.setFieldsValue(record)
    }
    setModalVisible(true)
  }, [editForm, initialValues])

  /**
   * 保存表单
   */
  const handleSave = useCallback(async () => {
    try {
      const values = await editForm.validateFields()
      if (editingRecord) {
        const updateData = { ...editingRecord, ...values }
        await crud.update(editingRecord.id, updateData)
      } else {
        await crud.create(values)
      }
      setModalVisible(false)
      setEditingRecord(null)
      editForm.resetFields()
      onModalClose?.()
    } catch (error) {
      console.error('保存失败:', error)
    }
  }, [editForm, editingRecord, crud, onModalClose])

  /**
   * 关闭模态框
   */
  const handleModalCancel = useCallback(() => {
    setModalVisible(false)
    setEditingRecord(null)
    editForm.resetFields()
    onModalClose?.()
  }, [editForm, onModalClose])

  /**
   * 删除单条记录
   */
  const handleDelete = useCallback(async (id: React.Key) => {
    try {
      await crud.remove(String(id))
      message.success('删除成功')
      setSelectedRowKeys([])
    } catch (error) {
      console.error('删除失败:', error)
    }
  }, [crud])

  /**
   * 批量删除
   */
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

  /**
   * 导出数据
   */
  const handleExport = useCallback(async () => {
    if (onExport) {
      await onExport(crud.data, searchForm.getFieldsValue())
    } else {
      message.info('导出功能需要配置 onExport 回调')
    }
  }, [onExport, crud.data, searchForm])

  // ========================================
  // 表格配置
  // ========================================

  /**
   * 行选择配置
   */
  const rowSelection = enableBatchOperations ? {
    selectedRowKeys,
    onChange: (keys: React.Key[]) => setSelectedRowKeys(keys),
    ...restProps.rowSelection
  } : restProps.rowSelection

  /**
   * 分页配置
   */
  const pagination = {
    current: crud.pagination.current,
    pageSize: crud.pagination.pageSize,
    total: crud.pagination.total,
    showSizeChanger: true,
    showQuickJumper: true,
    showTotal: (total: number) => `共 ${total} 条`,
    onChange: (page: number, pageSize: number) => {
      crud.loadPage(page, pageSize)
    }
  }

  // ========================================
  // 渲染
  // ========================================

  return (
    <div className={`smart-crud-page ${className || ''}`} style={style}>
      {/* 自定义头部 */}
      {renderHeader && renderHeader()}

      {/* 搜索表单 */}
      <CrudSearch
        fields={searchFields}
        form={searchForm}
        onSearch={handleSearch}
        onReset={handleReset}
      />

      {/* 工具栏 */}
      {toolbar && (
        <CrudToolbar
          showCreate={permissions.create !== false}
          onCreate={() => handleEdit()}
          onRefresh={handleRefresh}
          showExport={enableExport}
          exportDisabled={crud.data.length === 0}
          onExport={handleExport}
          enableBatchOperations={enableBatchOperations}
          selectedRowKeys={selectedRowKeys}
          onBatchDelete={handleBatchDelete}
          extra={renderExtra?.()}
        />
      )}

      {/* 数据表格 */}
      <CrudTable<T>
        dataSource={crud.data}
        columns={columns}
        loading={crud.loading}
        rowKey={rowKey}
        pagination={pagination}
        rowSelection={rowSelection}
        permissions={{
          update: permissions.update !== false,
          delete: permissions.delete !== false
        }}
        actionColumnWidth={actionColumnWidth}
        onEdit={handleEdit}
        onDelete={handleDelete}
        renderActions={renderActions}
        customActionRender={customActionRender}
      />

      {/* 表单模态框 */}
      <CrudForm<T>
        visible={modalVisible}
        form={editForm}
        fields={formFields}
        editingRecord={editingRecord}
        title={title}
        onOk={handleSave}
        onCancel={handleModalCancel}
        confirmLoading={crud.loading}
      />

      {/* 自定义底部 */}
      {renderFooter && renderFooter()}
    </div>
  )
}

// 添加显示名称
SmartCrudPage.displayName = 'SmartCrudPage'

