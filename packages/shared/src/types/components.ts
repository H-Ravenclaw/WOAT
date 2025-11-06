/**
 * 组件相关类型定义
 */

import { ReactNode, CSSProperties } from 'react'
import { BaseEntity } from './base'
import { CrudPageConfig } from './crud'
import { FormConfig, SearchFormConfig } from './form'
import { TableConfig } from './table'

// ========================================
// SmartCrudPage 组件Props
// ========================================

export interface SmartCrudPageProps<T extends BaseEntity = any> extends CrudPageConfig<T> {
  // 扩展属性
  className?: string
  style?: CSSProperties
  
  // 自定义渲染
  renderHeader?: () => ReactNode
  renderFooter?: () => ReactNode
  renderExtra?: () => ReactNode
  
  // 自定义操作列
  renderActions?: (record: T, actions: any) => ReactNode
  customActionRender?: (record: T, actions: any) => ReactNode
  
  // CRUD选项
  crudOptions?: {
    buildParams?: (params: any) => any
    [key: string]: any
  }
  
  // 操作列配置
  actionColumnWidth?: number
  
  // 批量操作
  enableBatchOperations?: boolean
  
  // 导出功能
  enableExport?: boolean
  onExport?: (data: T[], searchParams: any) => Promise<void> | void
  
  // 工具栏
  toolbar?: boolean
  
  // 自定义表单
  renderForm?: (form: any, config: FormConfig) => ReactNode
  
  // 自定义搜索
  renderSearch?: (form: any, config: SearchFormConfig) => ReactNode
  
  // 自定义表格
  renderTable?: (config: TableConfig<T>) => ReactNode
  
  // 表格行选择（透传给 Table 组件）
  rowSelection?: any
}

// ========================================
// SmartForm 组件Props
// ========================================

export interface SmartFormProps extends FormConfig {
  // 表单实例
  form?: any
  
  // 加载状态
  loading?: boolean
  
  // 样式
  className?: string
  style?: CSSProperties
  
  // 模式
  mode?: 'create' | 'edit' | 'view'
  
  // 数据
  initialData?: Record<string, any>
  
  // 提交处理
  onSubmit?: (values: any) => Promise<any> | any
  onSubmitSuccess?: (response: any) => void
  onSubmitFailed?: (error: Error) => void
}

// ========================================
// SmartTable 组件Props
// ========================================

export interface SmartTableProps<T extends BaseEntity = any> extends TableConfig<T> {
  // 加载状态
  loading?: boolean
  
  // 样式
  className?: string
  style?: CSSProperties
  
  // 数据请求
  request?: (params: any) => Promise<{ data: T[]; total: number }>
  
  // 刷新
  onRefresh?: () => void
  
  // 工具栏
  toolbar?: boolean | {
    title?: ReactNode
    actions?: ReactNode[]
  }
}

// ========================================
// SmartSearch 组件Props
// ========================================

export interface SmartSearchProps extends SearchFormConfig {
  // 表单实例
  form?: any
  
  // 加载状态
  loading?: boolean
  
  // 样式
  className?: string
  style?: CSSProperties
  
  // 提交处理
  onSearch?: (values: any) => void
  onReset?: () => void
  
  // 值变化
  onValuesChange?: (values: any) => void
}

// ========================================
// SmartModal 组件Props
// ========================================

export interface SmartModalProps {
  // 基础属性
  title?: ReactNode
  visible?: boolean
  width?: number | string
  
  // 样式
  className?: string
  bodyStyle?: CSSProperties
  
  // 行为
  maskClosable?: boolean
  keyboard?: boolean
  closable?: boolean
  destroyOnHidden?: boolean
  forceRender?: boolean
  
  // 底部按钮
  footer?: ReactNode
  okText?: string
  cancelText?: string
  okButtonProps?: any
  cancelButtonProps?: any
  
  // 事件
  onOk?: () => void
  onCancel?: () => void
  afterClose?: () => void
  
  // 加载状态
  confirmLoading?: boolean
}

// ========================================
// SmartDrawer 组件Props
// ========================================

export interface SmartDrawerProps {
  // 基础属性
  title?: ReactNode
  visible?: boolean
  width?: number | string
  height?: number | string
  placement?: 'top' | 'right' | 'bottom' | 'left'
  
  // 样式
  className?: string
  bodyStyle?: CSSProperties
  headerStyle?: CSSProperties
  
  // 行为
  mask?: boolean
  maskClosable?: boolean
  keyboard?: boolean
  closable?: boolean
  destroyOnHidden?: boolean
  
  // 事件
  onClose?: () => void
  afterVisibleChange?: (visible: boolean) => void
  
  // 底部按钮
  footer?: ReactNode
  footerStyle?: CSSProperties
}

// ========================================
// 权限组件Props
// ========================================

export interface PermissionGateProps {
  // 权限标识
  permission?: string | string[]
  
  // 权限检查函数
  check?: () => boolean
  checker?: () => boolean  // 兼容别名
  
  // 禁用状态
  disabled?: boolean
  
  // 子元素
  children: ReactNode
  
  // 无权限时的渲染
  fallback?: ReactNode
  
  // 权限模式
  mode?: 'all' | 'any' // all: 需要所有权限, any: 任一权限即可
}

// ========================================
// 布局组件Props
// ========================================

export interface LayoutProps {
  // 布局模式
  mode?: 'side' | 'top' | 'mix'
  
  // 侧边栏
  siderWidth?: number
  siderCollapsible?: boolean
  siderCollapsed?: boolean
  onSiderCollapse?: (collapsed: boolean) => void
  
  // 头部
  headerHeight?: number
  headerFixed?: boolean
  
  // 内容区
  contentPadding?: number | string
  
  // 面包屑
  breadcrumb?: boolean | ReactNode
  
  // 页脚
  footer?: ReactNode
  
  // 样式
  className?: string
  style?: CSSProperties
}

// ========================================
// 字典组件Props
// ========================================

export interface DictSelectProps {
  // 字典类型
  dictType: string
  
  // 字段映射
  valueField?: string  // 值字段名，默认 'value'
  labelField?: string  // 标签字段名，默认 'label'
  
  // 缓存控制
  useCache?: boolean   // 是否使用缓存，默认 true
  
  // 过滤器
  dictFilter?: (item: any) => boolean  // 字典项过滤函数
  
  // 选择器属性
  value?: any
  onChange?: (value: any) => void
  placeholder?: string
  disabled?: boolean
  allowClear?: boolean
  
  // 多选
  multiple?: boolean
  mode?: 'multiple' | 'tags'
  
  // 显示模式
  showCode?: boolean // 显示字典代码
  
  // 样式
  className?: string
  style?: CSSProperties
}

export interface DictTagProps {
  // 字典类型
  dictType: string
  
  // 字典值
  value?: any
  
  // 字段映射
  valueField?: string  // 值字段名，默认 'value'
  labelField?: string  // 标签字段名，默认 'label'
  colorField?: string  // 颜色字段名，默认 'color'
  
  // 缓存控制
  useCache?: boolean   // 是否使用缓存，默认 true
  
  // 自定义颜色映射
  colorMap?: Record<string | number, string>
  
  // 默认值
  defaultLabel?: string  // 默认标签
  defaultColor?: string  // 默认颜色
  
  // 显示模式
  showCode?: boolean // 显示字典代码
  
  // 颜色（直接设置，优先级低于字典项中的颜色）
  color?: string
  
  // 样式
  className?: string
  style?: CSSProperties
}
