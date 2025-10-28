/**
 * CrudForm - 表单模态框组件
 * 负责渲染新增/编辑表单
 */

import React, { memo, useEffect } from 'react'
import { Modal, Form, Input, InputNumber, Select, Switch, DatePicker, TreeSelect, Divider } from 'antd'
import type { FormInstance } from 'antd'
import type { FormFieldConfig } from '../../../types/form'
import type { BaseEntity } from '../../../types/base'

const { TextArea } = Input
const { RangePicker } = DatePicker

export interface CrudFormProps<T extends BaseEntity = any> {
  /**
   * 模态框可见性
   */
  visible: boolean
  
  /**
   * Form 实例
   */
  form: FormInstance
  
  /**
   * 表单字段配置
   */
  fields: FormFieldConfig[]
  
  /**
   * 编辑中的记录（null 表示新增）
   */
  editingRecord?: T | null
  
  /**
   * 模态框标题
   */
  title?: string
  
  /**
   * 确认回调
   */
  onOk: () => void
  
  /**
   * 取消回调
   */
  onCancel: () => void
  
  /**
   * 确认按钮文本
   */
  okText?: string
  
  /**
   * 取消按钮文本
   */
  cancelText?: string
  
  /**
   * 确认按钮加载状态
   */
  confirmLoading?: boolean
  
  /**
   * 模态框宽度
   */
  width?: number | string
  
  /**
   * 表单布局
   */
  formLayout?: 'horizontal' | 'vertical' | 'inline'
  
  /**
   * 表单标签列布局
   */
  labelCol?: any
  
  /**
   * 表单控件列布局
   */
  wrapperCol?: any
}

/**
 * 渲染单个表单字段
 */
const renderFormField = (field: FormFieldConfig, form: FormInstance) => {
  const commonProps = {
    placeholder: field.placeholder,
    disabled: field.disabled,
    style: { width: '100%' }
  }

  switch (field.type) {
    case 'input':
      return (
        <Form.Item
          key={field.name}
          name={field.name}
          label={field.label}
          rules={field.rules}
        >
          <Input {...commonProps} />
        </Form.Item>
      )
    
    case 'textarea':
      return (
        <Form.Item
          key={field.name}
          name={field.name}
          label={field.label}
          rules={field.rules}
        >
          <TextArea {...commonProps} rows={field.rows || 4} />
        </Form.Item>
      )
    
    case 'number':
      return (
        <Form.Item
          key={field.name}
          name={field.name}
          label={field.label}
          rules={field.rules}
        >
          <InputNumber 
            {...commonProps} 
            min={field.min} 
            max={field.max}
            step={field.step}
          />
        </Form.Item>
      )
    
    case 'select':
      return (
        <Form.Item
          key={field.name}
          name={field.name}
          label={field.label}
          rules={field.rules}
        >
          <Select 
            {...commonProps}
            options={field.options}
            mode={field.mode}
            allowClear
          />
        </Form.Item>
      )
    
    case 'treeSelect':
      return (
        <Form.Item
          key={field.name}
          name={field.name}
          label={field.label}
          rules={field.rules}
        >
          <TreeSelect
            {...commonProps}
            treeData={field.treeData || []}
            fieldNames={{
              label: field.labelField || 'label',
              value: field.valueField || 'value',
              children: 'children'
            }}
            allowClear
            treeDefaultExpandAll
          />
        </Form.Item>
      )
    
    case 'switch':
      return (
        <Form.Item
          key={field.name}
          name={field.name}
          label={field.label}
          valuePropName="checked"
          rules={field.rules}
        >
          <Switch disabled={field.disabled} />
        </Form.Item>
      )
    
    case 'date':
      return (
        <Form.Item
          key={field.name}
          name={field.name}
          label={field.label}
          rules={field.rules}
        >
          <DatePicker {...commonProps} />
        </Form.Item>
      )
    
    case 'dateRange':
      return (
        <Form.Item
          key={field.name}
          name={field.name}
          label={field.label}
          rules={field.rules}
        >
          <RangePicker disabled={field.disabled} style={{ width: '100%' }} />
        </Form.Item>
      )
    
    case 'hidden':
      return (
        <Form.Item key={field.name} name={field.name} hidden>
          <Input type="hidden" />
        </Form.Item>
      )
    
    case 'divider':
      return (
        <Divider 
          key={field.name}
          orientation={field.dividerOrientation || 'left'}
          dashed={field.dividerDashed !== false}
          style={{ margin: '12px 0' }}
        >
          {field.dividerText}
        </Divider>
      )
    
    case 'custom':
      return field.render ? (
        <Form.Item
          key={field.name}
          name={field.name}
          label={field.label}
          rules={field.rules}
        >
          {field.render(field, form)}
        </Form.Item>
      ) : null
    
    default:
      return null
  }
}

/**
 * CrudForm 组件
 */
export const CrudForm = memo<CrudFormProps>(({
  visible,
  form,
  fields,
  editingRecord,
  title,
  onOk,
  onCancel,
  okText = '确定',
  cancelText = '取消',
  confirmLoading = false,
  width = 600,
  formLayout = 'horizontal',
  labelCol = { span: 6 },
  wrapperCol = { span: 16 }
}) => {
  // 当编辑记录变化时，更新表单值
  useEffect(() => {
    if (visible && editingRecord) {
      form.setFieldsValue(editingRecord)
    }
  }, [visible, editingRecord, form])

  // 生成模态框标题
  const modalTitle = title || (editingRecord ? '编辑' : '新增')

  return (
    <Modal
      title={modalTitle}
      open={visible}
      onOk={onOk}
      onCancel={onCancel}
      okText={okText}
      cancelText={cancelText}
      confirmLoading={confirmLoading}
      width={width}
      afterClose={() => form.resetFields()}
    >
      <Form
        form={form}
        layout={formLayout}
        labelCol={labelCol}
        wrapperCol={wrapperCol}
        preserve={false}
      >
        {fields.map(field => renderFormField(field, form))}
      </Form>
    </Modal>
  )
})

CrudForm.displayName = 'CrudForm'

