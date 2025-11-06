/**
 * 场景联动新增/编辑表单弹窗
 */

import React, { useEffect } from 'react'
import { Modal, Form, Input, Select } from 'antd'
import type { SceneLinkage } from '@shared'

interface SceneLinkageFormModalProps {
  open: boolean
  editingData: SceneLinkage | null
  eventSourceOptions: any[]
  onClose: () => void
  onSave: (values: any) => Promise<void>
}

export const SceneLinkageFormModal: React.FC<SceneLinkageFormModalProps> = ({
  open,
  editingData,
  eventSourceOptions,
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
      title={isEdit ? '编辑场景联动' : '新增场景联动'}
      open={open}
      onOk={handleSubmit}
      onCancel={handleCancel}
      width={600}
      destroyOnHidden
    >
      <Form
        form={form}
        layout="vertical"
      >
        <Form.Item
          name="name"
          label="场景名称"
          rules={[{ required: true, message: '请输入场景名称' }]}
        >
          <Input placeholder="请输入场景名称" maxLength={32} />
        </Form.Item>

        <Form.Item
          name="eventSourceId"
          label="所属事件源"
          rules={[{ required: true, message: '请选择所属事件源' }]}
          extra="警告：修改事件源将删除所有联动项"
        >
          <Select
            placeholder="请选择所属事件源"
            options={eventSourceOptions}
            showSearch
            filterOption={(input, option) =>
              String(option?.label ?? '').toLowerCase().includes(input.toLowerCase())
            }
          />
        </Form.Item>
      </Form>
    </Modal>
  )
}


