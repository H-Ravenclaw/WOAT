/**
 * 功能模型编辑Modal
 */

import React from 'react'
import { Modal, Form, Input, Row, Col, Radio } from 'antd'
import { TRIGGER_MODE_OPTIONS, DEBUG_OPTIONS, FUNC_TYPE_OPTIONS } from '../../constants'
import type { ModelApi } from '../../types'

interface FunctionModalProps {
  visible: boolean
  editData: ModelApi | null
  onSave: (values: any) => Promise<void>
  onCancel: () => void
}

export const FunctionModal: React.FC<FunctionModalProps> = ({
  visible,
  editData,
  onSave,
  onCancel
}) => {
  const [form] = Form.useForm()

  // 当编辑数据变化时，更新表单
  React.useEffect(() => {
    if (visible && editData) {
      form.setFieldsValue(editData)
    } else if (visible && !editData) {
      form.resetFields()
    }
  }, [visible, editData, form])

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      await onSave(values)
      form.resetFields()
    } catch (error) {
      console.error('表单验证失败:', error)
    }
  }

  const handleCancel = () => {
    form.resetFields()
    onCancel()
  }

  return (
    <Modal
      title={editData?.id ? '编辑功能' : '新增功能'}
      open={visible}
      onCancel={handleCancel}
      onOk={handleSubmit}
      width={920}
      zIndex={1002}
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          triggerMode: 'passive',
          debug: false
        }}
      >
        <Row gutter={16}>
          <Col span={8}>
            <Form.Item name="name" label="功能名称" rules={[{ required: true, message: '请输入功能名称' }]}>
              <Input placeholder="请输入功能名称" maxLength={18} />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="code" label="接口代码" rules={[{ required: true, message: '请输入接口代码' }]}>
              <Input placeholder="请输入接口代码" maxLength={64} disabled={!!editData?.id} />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="funcType" label="功能类型">
              <Radio.Group options={FUNC_TYPE_OPTIONS} />
            </Form.Item>
          </Col>
        </Row>
        
        <Row gutter={16}>
          <Col span={8}>
            <Form.Item name="triggerMode" label="触发方式">
              <Radio.Group options={TRIGGER_MODE_OPTIONS} disabled />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="debug" label="是否调试">
              <Radio.Group options={DEBUG_OPTIONS} />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="direct" label="协议指令">
              <Input placeholder="协议指令代码" />
            </Form.Item>
          </Col>
        </Row>
        
        <Row gutter={16}>
          <Col span={24}>
            <Form.Item name="remark" label="功能说明">
              <Input.TextArea placeholder="功能说明" maxLength={64} rows={3} />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  )
}
