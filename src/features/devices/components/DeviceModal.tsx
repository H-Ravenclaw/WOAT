import { useEffect } from 'react'
import { Modal, Form, Input, Select, message } from 'antd'
import { useMutation } from '@tanstack/react-query'
import { deviceService } from '@/services/deviceService'
import { Device, CreateDeviceRequest, UpdateDeviceRequest } from '@/types'

const { Option } = Select
const { TextArea } = Input

interface DeviceModalProps {
  visible: boolean
  device?: Device | null
  onClose: () => void
  onSuccess: () => void
}

export function DeviceModal({ visible, device, onClose, onSuccess }: DeviceModalProps) {
  const [form] = Form.useForm()
  const isEdit = !!device

  // Create device mutation
  const createMutation = useMutation({
    mutationFn: deviceService.createDevice,
    onSuccess: () => {
      message.success('设备创建成功')
      onSuccess()
      form.resetFields()
    },
    onError: (error: any) => {
      message.error(error.message || '创建失败')
    },
  })

  // Update device mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateDeviceRequest }) =>
      deviceService.updateDevice(id, data),
    onSuccess: () => {
      message.success('设备更新成功')
      onSuccess()
    },
    onError: (error: any) => {
      message.error(error.message || '更新失败')
    },
  })

  useEffect(() => {
    if (visible && device) {
      form.setFieldsValue({
        name: device.name,
        type: device.type,
        location: device.location,
        description: device.description,
        status: device.status,
      })
    } else if (visible) {
      form.resetFields()
    }
  }, [visible, device, form])

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      
      if (isEdit && device) {
        updateMutation.mutate({ id: device.id, data: values })
      } else {
        createMutation.mutate(values)
      }
    } catch (error) {
      console.error('Validation failed:', error)
    }
  }

  const handleCancel = () => {
    form.resetFields()
    onClose()
  }

  return (
    <Modal
      title={isEdit ? '编辑设备' : '新增设备'}
      open={visible}
      onOk={handleSubmit}
      onCancel={handleCancel}
      confirmLoading={createMutation.isPending || updateMutation.isPending}
      width={600}
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          status: 'offline',
          type: 'sensor',
        }}
      >
        <Form.Item
          label="设备名称"
          name="name"
          rules={[
            { required: true, message: '请输入设备名称' },
            { max: 100, message: '设备名称不能超过100个字符' },
          ]}
        >
          <Input placeholder="请输入设备名称" />
        </Form.Item>

        <Form.Item
          label="设备类型"
          name="type"
          rules={[{ required: true, message: '请选择设备类型' }]}
        >
          <Select placeholder="请选择设备类型">
            <Option value="sensor">传感器</Option>
            <Option value="gateway">网关</Option>
            <Option value="actuator">执行器</Option>
            <Option value="camera">摄像头</Option>
          </Select>
        </Form.Item>

        <Form.Item
          label="设备状态"
          name="status"
          rules={[{ required: true, message: '请选择设备状态' }]}
        >
          <Select placeholder="请选择设备状态">
            <Option value="online">在线</Option>
            <Option value="offline">离线</Option>
            <Option value="error">故障</Option>
            <Option value="maintenance">维护中</Option>
          </Select>
        </Form.Item>

        <Form.Item
          label="设备位置"
          name="location"
          rules={[
            { required: true, message: '请输入设备位置' },
            { max: 200, message: '设备位置不能超过200个字符' },
          ]}
        >
          <Input placeholder="请输入设备位置" />
        </Form.Item>

        <Form.Item
          label="设备描述"
          name="description"
          rules={[{ max: 500, message: '设备描述不能超过500个字符' }]}
        >
          <TextArea
            rows={4}
            placeholder="请输入设备描述（可选）"
          />
        </Form.Item>
      </Form>
    </Modal>
  )
}
