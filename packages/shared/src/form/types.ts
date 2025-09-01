import type { Rule } from 'antd/es/form'
import type { ReactNode } from 'react'

export type FormFieldType = 
  | 'input' 
  | 'password' 
  | 'textarea' 
  | 'select' 
  | 'multiSelect' 
  | 'treeSelect' 
  | 'radio' 
  | 'checkbox' 
  | 'date' 
  | 'dateRange'

export interface FormFieldOption {
  label: string
  value: string | number
  disabled?: boolean
}

export interface FormFieldConfig {
  name: string
  label: string
  type: FormFieldType
  required?: boolean
  rules?: Rule[]
  placeholder?: string
  disabled?: boolean
  span?: number // Grid span (1-24)
  options?: FormFieldOption[]
  treeData?: any[]
  loading?: boolean
  maxLength?: number
  rows?: number
  showCount?: boolean
  mode?: 'multiple' | 'tags'
  allowClear?: boolean
  showSearch?: boolean
  filterOption?: (input: string, option: any) => boolean
  dependencies?: string[]
  render?: (value: any, record: any) => ReactNode
}

export interface FormConfig {
  fields: FormFieldConfig[]
  layout?: 'horizontal' | 'vertical' | 'inline'
  labelCol?: any
  wrapperCol?: any
  initialValues?: Record<string, any>
}
