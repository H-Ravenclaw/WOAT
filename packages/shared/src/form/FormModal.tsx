import { useState, useEffect } from 'react'
import { Drawer, Button, Space, Form, message } from 'antd'
import { useMutation } from '@tanstack/react-query'
import { DynamicForm } from './DynamicFormField'
import { useLinkView } from '../contexts/LinkViewContext'
import type { FormFieldConfig } from './types'

interface FormModalProps<T = any> {
  visible: boolean
  title?: string
  width?: number
  data?: T | null
  fields: FormFieldConfig[]
  onClose: () => void
  onSuccess: () => void
  onCreate?: (data: any) => Promise<any>
  onUpdate?: (id: string, data: any) => Promise<any>
  transformSubmitData?: (formData: any, isEdit: boolean) => any
  transformInitialData?: (data: T) => any
  dependencies?: Record<string, any>
  getContainer?: () => HTMLElement
  // Context 集成相关
  reloadTag?: string
  autoCloseOnSuccess?: boolean
}

export function FormModal<T extends { id?: string | number }>({
  visible,
  title,
  width = 640,
  data,
  fields,
  onClose,
  onSuccess,
  onCreate,
  onUpdate,
  transformSubmitData,
  transformInitialData,
  dependencies = {},
  getContainer,
  reloadTag,
  autoCloseOnSuccess = true,
}: FormModalProps<T>) {
  const [form] = Form.useForm()
  const isEdit = !!data
  const linkView = useLinkView()

  // Create mutation
  const createMutation = useMutation({
    mutationFn: onCreate || (() => Promise.reject('onCreate not provided')),
    onSuccess: () => {
      message.success('创建成功')
      handleSuccess()
      form.resetFields()
    },
    onError: (error: any) => {
      message.error(error.message || '创建失败')
    },
  })

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data: updateData }: { id: string; data: any }) =>
      onUpdate ? onUpdate(id, updateData) : Promise.reject('onUpdate not provided'),
    onSuccess: () => {
      message.success('更新成功')
      handleSuccess()
    },
    onError: (error: any) => {
      message.error(error.message || '更新失败')
    },
  })

  // 监听 close-modal 事件
  useEffect(() => {
    const unsubscribe = linkView.on('close-modal', () => {
      onClose()
    })
    return unsubscribe
  }, [linkView, onClose])

  // 成功后的处理
  const handleSuccess = () => {
    // 触发数据重新加载
    if (reloadTag) {
      linkView.reload(reloadTag)
    }
    
    // 自动关闭弹窗
    if (autoCloseOnSuccess) {
      linkView.closeModal()
    }
    
    onSuccess()
  }

  // Set form values when data changes
  useEffect(() => {
    if (isEdit && data && visible) {
      const initialData = transformInitialData ? transformInitialData(data) : data
      form.setFieldsValue(initialData)
    } else if (!isEdit && visible) {
      form.resetFields()
      // Set default values from field configs
      const defaultValues: Record<string, any> = {}
      fields.forEach(field => {
        if (field.type === 'radio' && field.options?.[0]) {
          defaultValues[field.name] = field.options[0].value
        }
      })
      form.setFieldsValue(defaultValues)
    }
  }, [isEdit, data, visible, form, fields, transformInitialData])

  // Prevent background scrolling when modal is open
  useEffect(() => {
    if (visible && getContainer) {
      const container = getContainer()
      if (container) {
        container.style.overflow = 'hidden'
        
        const preventWheel = (e: WheelEvent) => {
          const target = e.target as Element
          const drawerContent = target.closest('.ant-drawer-content')
          const drawerBody = target.closest('.ant-drawer-body')
          
          if (!drawerContent && !drawerBody) {
            e.preventDefault()
            e.stopPropagation()
          }
        }
        
        container.addEventListener('wheel', preventWheel, { passive: false })
        
        return () => {
          container.style.overflow = ''
          container.removeEventListener('wheel', preventWheel)
        }
      }
    }
  }, [visible, getContainer])

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      const submitData = transformSubmitData ? transformSubmitData(values, isEdit) : values

      if (isEdit && data?.id) {
        await updateMutation.mutateAsync({ 
          id: String(data.id), 
          data: submitData 
        })
      } else {
        await createMutation.mutateAsync(submitData)
      }
    } catch (error) {
      // Error handling is done in mutation callbacks
    }
  }

  const handleCancel = () => {
    form.resetFields()
    onClose()
  }

  const modalTitle = title || (isEdit ? '编辑' : '新增')

  return (
    <Drawer
      title={modalTitle}
      placement="left"
      open={visible}
      onClose={handleCancel}
      width={width}
      getContainer={getContainer}
      rootStyle={{ position: 'absolute', zIndex: 1050 }}
      mask
      maskClosable
      destroyOnClose
      styles={{
        content: { display: 'flex', flexDirection: 'column', height: '100%', maxHeight: '100%' },
        body: { flex: 1, minHeight: 0, overflow: 'auto' },
      }}
      footer={
        <Space style={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
          <Button onClick={handleCancel}>取消</Button>
          <Button 
            type="primary" 
            onClick={handleSubmit} 
            loading={createMutation.isPending || updateMutation.isPending}
          >
            {isEdit ? '保存' : '创建'}
          </Button>
        </Space>
      }
    >
      <DynamicForm
        fields={fields}
        form={form}
        dependencies={dependencies}
      />
    </Drawer>
  )
}
