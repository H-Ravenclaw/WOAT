/**
 * 表单相关类型定义
 */

import { Rule } from 'antd/es/form'
import { Option, TreeNode } from './base'

// ========================================
// 表单字段类型
// ========================================

export type FormFieldType = 
  | 'input'
  | 'textarea'
  | 'number'
  | 'password'
  | 'select'
  | 'radio'
  | 'checkbox'
  | 'switch'
  | 'date'
  | 'dateRange'
  | 'time'
  | 'timeRange'
  | 'datetime'
  | 'datetimeRange'
  | 'treeSelect'
  | 'cascader'
  | 'upload'
  | 'rate'
  | 'slider'
  | 'color'
  | 'json'
  | 'markdown'
  | 'richtext'
  | 'code'
  | 'hidden'
  | 'divider'
  | 'custom'

// ========================================
// 表单字段配置
// ========================================

export interface FormFieldConfig {
  // 基础属性
  name: string
  label: string
  type?: FormFieldType
  placeholder?: string
  defaultValue?: any
  initialValue?: any
  disabled?: boolean
  disabledOnEdit?: boolean // 编辑时禁用
  readonly?: boolean
  hidden?: boolean
  required?: boolean
  
  // 验证规则
  rules?: Rule[]
  
  // 布局属性
  span?: number
  offset?: number
  labelCol?: { span?: number; offset?: number }
  wrapperCol?: { span?: number; offset?: number }
  
  // 选项数据
  options?: Option[]
  
  // 远程数据
  url?: string
  method?: 'GET' | 'POST'
  params?: Record<string, any>
  labelField?: string
  valueField?: string
  
  // 字典数据
  dict?: string
  
  // 树形数据
  treeData?: TreeNode[] | any[]
  treeCheckable?: boolean
  treeDefaultExpandAll?: boolean
  
  // 加载状态
  loading?: boolean
  
  // 级联数据
  cascaderOptions?: any[]
  
  // 分隔线配置
  dividerText?: string
  dividerOrientation?: 'left' | 'center' | 'right'
  dividerDashed?: boolean
  
  // 上传配置
  uploadConfig?: {
    action?: string
    accept?: string
    multiple?: boolean
    maxCount?: number
    maxSize?: number // MB
    listType?: 'text' | 'picture' | 'picture-card'
    beforeUpload?: (file: File) => boolean | Promise<boolean>
    customRequest?: (options: any) => void
  }
  
  // 数字配置
  numberConfig?: {
    min?: number
    max?: number
    step?: number
    precision?: number
    formatter?: (value: number | string | undefined) => string
    parser?: (value: string | undefined) => number | string
  }
  
  // 日期配置
  dateConfig?: {
    format?: string
    showTime?: boolean | { format?: string }
    picker?: 'date' | 'week' | 'month' | 'quarter' | 'year'
    disabledDate?: (current: any) => boolean
    ranges?: Record<string, [any, any]>
  }
  
  // 联动配置
  dependencies?: string[]
  getValueFromDependencies?: (values: any) => any
  onDependenciesChange?: (values: any, form: any) => void
  
  // 自定义渲染
  render?: (field: FormFieldConfig, form: any) => React.ReactNode
  
  // 其他属性
  tooltip?: string
  help?: string
  extra?: string
  allowClear?: boolean
  showSearch?: boolean
  width?: number
  
  // 事件处理
  onChange?: (value: any, form?: any) => void
  onBlur?: (e: any) => void
  onFocus?: (e: any) => void
  onSearch?: (value: string) => void
  
  // 自定义属性
  [key: string]: any
}

// ========================================
// 表单配置
// ========================================

export interface FormConfig {
  // 表单字段
  fields: FormFieldConfig[]
  
  // 布局配置
  layout?: 'horizontal' | 'vertical' | 'inline'
  labelAlign?: 'left' | 'right'
  labelCol?: { span?: number; offset?: number }
  wrapperCol?: { span?: number; offset?: number }
  colon?: boolean
  
  // 栅格布局
  gutter?: number | [number, number]
  cols?: number
  
  // 表单状态
  disabled?: boolean
  readonly?: boolean
  
  // 提交配置
  submitText?: string
  cancelText?: string
  resetText?: string
  showCancel?: boolean
  showReset?: boolean
  
  // 初始值
  initialValues?: Record<string, any>
  
  // 验证配置
  validateMessages?: any
  validateTrigger?: string | string[]
  
  // 钩子函数
  onSubmit?: (values: any) => Promise<any> | any
  onCancel?: () => void
  onReset?: () => void
  onValuesChange?: (changedValues: any, allValues: any) => void
  onFieldsChange?: (changedFields: any[], allFields: any[]) => void
  
  // 自定义按钮
  customActions?: Array<{
    key: string
    text: string
    type?: 'primary' | 'default' | 'dashed' | 'text' | 'link'
    danger?: boolean
    onClick?: (values: any, form: any) => void
  }>
}

// ========================================
// 搜索表单配置
// ========================================

export interface SearchFieldConfig extends Omit<FormFieldConfig, 'rules' | 'required'> {
  // 搜索特有属性
  operator?: 'eq' | 'ne' | 'gt' | 'ge' | 'lt' | 'le' | 'like' | 'in' | 'between'
  quickSearch?: boolean // 是否为快捷搜索字段
  mode?: 'multiple' | 'tags'
}

export interface SearchFormConfig {
  fields: SearchFieldConfig[]
  
  // 布局配置
  layout?: 'horizontal' | 'vertical' | 'inline'
  cols?: number // 每行显示几个字段
  
  // 折叠配置
  collapsible?: boolean
  defaultCollapsed?: boolean
  collapseCount?: number // 默认显示几个字段
  
  // 按钮配置
  searchText?: string
  resetText?: string
  showReset?: boolean
  
  // 钩子函数
  onSearch?: (values: any) => void
  onReset?: () => void
  
  // 高级搜索
  advanced?: boolean
  onAdvancedSearch?: () => void
}
