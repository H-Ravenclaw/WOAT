import type { FormFieldConfig } from './types'
import { ValidationRules } from './validationRules'

// 用户相关字段配置
export const UserFieldConfigs = {
  account: (): FormFieldConfig => ({
    name: 'account',
    label: '账号',
    type: 'input',
    required: true,
    rules: ValidationRules.account(),
    placeholder: '请输入账号',
    span: 8,
  }),

  name: (): FormFieldConfig => ({
    name: 'name',
    label: '用户名',
    type: 'input',
    required: true,
    rules: ValidationRules.username(),
    placeholder: '请输入用户名',
    span: 8,
  }),

  phone: (required = false): FormFieldConfig => ({
    name: 'phone',
    label: '手机号',
    type: 'input',
    required,
    rules: ValidationRules.phone(required),
    placeholder: '请输入手机号',
    span: 8,
  }),

  email: (required = false): FormFieldConfig => ({
    name: 'email',
    label: '邮箱',
    type: 'input',
    required,
    rules: ValidationRules.email(required),
    placeholder: '请输入邮箱',
    span: 24,
  }),

  password: (): FormFieldConfig => ({
    name: 'password',
    label: '密码',
    type: 'password',
    required: true,
    rules: ValidationRules.password(),
    placeholder: '请输入密码',
    span: 24,
  }),

  status: (): FormFieldConfig => ({
    name: 'status',
    label: '用户状态',
    type: 'radio',
    required: true,
    rules: [ValidationRules.required('请选择状态')],
    span: 12,
    options: [
      { label: '启用', value: 'enabled' },
      { label: '禁用', value: 'disabled' },
    ],
  }),

  gender: (): FormFieldConfig => ({
    name: 'gender',
    label: '性别',
    type: 'radio',
    span: 12,
    options: [
      { label: '男', value: 'male' },
      { label: '女', value: 'female' },
      { label: '其他', value: 'other' },
    ],
  }),

  orgId: (treeData: any[] = [], loading = false): FormFieldConfig => ({
    name: 'orgId',
    label: '机构',
    type: 'treeSelect',
    span: 24,
    treeData,
    loading,
    placeholder: '请选择机构',
    allowClear: true,
    showSearch: true,
  }),

  roleIds: (options: any[] = [], loading = false): FormFieldConfig => ({
    name: 'roleIds',
    label: '角色',
    type: 'multiSelect',
    required: true,
    rules: [ValidationRules.required('请选择角色')],
    span: 24,
    options: options.map((role: any) => ({
      label: role.name,
      value: String(role.id),
    })),
    loading,
    placeholder: '请选择角色',
    allowClear: true,
    showSearch: true,
    filterOption: (input: string, option: any) => 
      option?.label?.toLowerCase().includes(input.toLowerCase()),
  }),

  description: (): FormFieldConfig => ({
    name: 'description',
    label: '用户简介',
    type: 'textarea',
    span: 24,
    placeholder: '请输入用户简介',
    rows: 4,
    maxLength: 200,
    showCount: true,
  }),
}

// 通用字段配置生成器
export const createFieldConfig = (
  name: string,
  label: string,
  type: FormFieldConfig['type'],
  options?: Partial<FormFieldConfig>
): FormFieldConfig => ({
  name,
  label,
  type,
  span: 24,
  ...options,
})
