/**
 * 表单Hook
 */

import { useState, useCallback, useEffect } from 'react'
import { Form } from 'antd'
import type { FormInstance } from 'antd/es/form'
import type { FormFieldConfig } from '../types'

interface UseFormOptions {
  fields?: FormFieldConfig[]
  initialValues?: Record<string, any>
  onValuesChange?: (changedValues: any, allValues: any) => void
  onSubmit?: (values: any) => Promise<any> | any
}

export function useForm(options: UseFormOptions = {}) {
  const { fields = [], initialValues = {}, onValuesChange, onSubmit } = options
  
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [values, setValues] = useState(initialValues)
  
  // 处理表单提交
  const handleSubmit = useCallback(async () => {
    try {
      setLoading(true)
      const formValues = await form.validateFields()
      
      if (onSubmit) {
        await onSubmit(formValues)
      }
      
      return formValues
    } catch (error) {
      console.error('表单验证失败:', error)
      throw error
    } finally {
      setLoading(false)
    }
  }, [form, onSubmit])
  
  // 处理表单值变化
  const handleValuesChange = useCallback((changed: any, all: any) => {
    setValues(all)
    onValuesChange?.(changed, all)
  }, [onValuesChange])
  
  // 重置表单
  const reset = useCallback(() => {
    form.resetFields()
    setValues(initialValues)
  }, [form, initialValues])
  
  // 设置表单值
  const setFieldsValue = useCallback((values: any) => {
    form.setFieldsValue(values)
    setValues({ ...form.getFieldsValue(), ...values })
  }, [form])
  
  // 获取表单值
  const getFieldsValue = useCallback(() => {
    return form.getFieldsValue()
  }, [form])
  
  // 验证表单
  const validate = useCallback(async () => {
    return await form.validateFields()
  }, [form])
  
  // 设置字段错误
  const setFieldsError = useCallback((errors: Array<{ name: string | string[]; errors: string[] }>) => {
    form.setFields(errors)
  }, [form])
  
  // 初始化表单值
  useEffect(() => {
    if (Object.keys(initialValues).length > 0) {
      form.setFieldsValue(initialValues)
    }
  }, [])
  
  return {
    form,
    loading,
    values,
    handleSubmit,
    handleValuesChange,
    reset,
    setFieldsValue,
    getFieldsValue,
    validate,
    setFieldsError
  }
}
