/**
 * 事件源新增/编辑表单弹窗
 */

import React, { useEffect } from 'react'
import { Modal, Form, Input, Select, Radio, TreeSelect } from 'antd'
import type { EventSource } from '@shared'
import { CRON_OPTIONS } from '../utils/cronUtils'

interface EventSourceFormModalProps {
  open: boolean
  editingData: EventSource | null
  productOptions: any[]
  deviceGroupOptions: any[]
  onClose: () => void
  onSave: (values: any) => Promise<void>
}

export const EventSourceFormModal: React.FC<EventSourceFormModalProps> = ({
  open,
  editingData,
  productOptions,
  deviceGroupOptions,
  onClose,
  onSave
}) => {
  const [form] = Form.useForm()
  const isEdit = !!editingData

  useEffect(() => {
    if (open) {
      if (editingData) {
        form.setFieldsValue(editingData)
      } else {
        form.resetFields()
      }
    }
  }, [open, editingData, form])

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      await onSave(values)
      form.resetFields()
      onClose()
    } catch (error) {
      console.error('表单验证失败:', error)
    }
  }

  const handleCancel = () => {
    form.resetFields()
    onClose()
  }

  return (
    <Modal
      title={isEdit ? '编辑事件源' : '新增事件源'}
      open={open}
      onOk={handleSubmit}
      onCancel={handleCancel}
      width={680}
      destroyOnHidden
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{ status: 'enabled', type: 'event' }}
      >
        <Form.Item
          name="name"
          label="事件源名称"
          rules={[{ required: true, message: '请输入事件源名称' }]}
        >
          <Input placeholder="请输入事件源名称" maxLength={32} />
        </Form.Item>

        {/* 事件源类型固定为"数据触发" */}
        <Form.Item name="type" hidden>
          <Input />
        </Form.Item>
        <Form.Item label="事件源类型">
          <Input value="数据触发" disabled />
        </Form.Item>

        <Form.Item
          name="productIds"
          label="所属产品"
          rules={[{ required: true, message: '请选择所属产品' }]}
          tooltip="可选择多个产品"
        >
          <Select
            mode="multiple"
            placeholder="请选择所属产品（可多选）"
            options={productOptions}
            showSearch
            filterOption={(input, option) =>
              String(option?.label ?? '').toLowerCase().includes(input.toLowerCase())
            }
            maxTagCount="responsive"
          />
        </Form.Item>

        <Form.Item
          name="deviceGroupIds"
          label="设备分组"
          tooltip="不选择则对产品下所有设备生效，可选择多个分组"
        >
          <TreeSelect
            multiple
            placeholder="请选择设备分组（可选，可多选）"
            treeData={deviceGroupOptions}
            treeDefaultExpandAll
            allowClear
            maxTagCount="responsive"
            treeCheckable
            showCheckedStrategy={TreeSelect.SHOW_PARENT}
          />
        </Form.Item>

        <Form.Item
          name="cron"
          label="采集周期"
          rules={[{ required: true, message: '请选择采集周期' }]}
        >
          <Select
            placeholder="请选择采集周期"
            options={CRON_OPTIONS}
          />
        </Form.Item>

        <Form.Item
          name="status"
          label="状态"
          rules={[{ required: true }]}
        >
          <Radio.Group>
            <Radio value="enabled">启用</Radio>
            <Radio value="disabled">停用</Radio>
          </Radio.Group>
        </Form.Item>

        <Form.Item name="reason" label="备注">
          <Input.TextArea 
            placeholder="请输入备注信息（可选）" 
            rows={3}
            maxLength={200}
            showCount
          />
        </Form.Item>
      </Form>
    </Modal>
  )
}


