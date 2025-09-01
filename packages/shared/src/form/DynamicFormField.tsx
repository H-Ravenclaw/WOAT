import React from 'react'
import { 
  Form, 
  Input, 
  Select, 
  TreeSelect, 
  Radio, 
  Checkbox, 
  DatePicker,
  Row,
  Col 
} from 'antd'
import type { FormFieldConfig } from './types'

const { Option } = Select
const { TextArea, Password } = Input
const { RangePicker } = DatePicker

interface DynamicFormFieldProps {
  config: FormFieldConfig
  dependencies?: Record<string, any>
}

export const DynamicFormField: React.FC<DynamicFormFieldProps> = ({ 
  config 
}) => {
  const renderField = () => {
    switch (config.type) {
      case 'input':
        return (
          <Input
            placeholder={config.placeholder}
            disabled={config.disabled}
            maxLength={config.maxLength}
            showCount={config.showCount}
            allowClear={config.allowClear}
          />
        )

      case 'password':
        return (
          <Password
            placeholder={config.placeholder}
            disabled={config.disabled}
            maxLength={config.maxLength}
            allowClear={config.allowClear}
          />
        )

      case 'textarea':
        return (
          <TextArea
            placeholder={config.placeholder}
            disabled={config.disabled}
            rows={config.rows || 4}
            maxLength={config.maxLength}
            showCount={config.showCount}
          />
        )

      case 'select':
        return (
          <Select
            placeholder={config.placeholder}
            disabled={config.disabled}
            loading={config.loading}
            allowClear={config.allowClear}
            showSearch={config.showSearch}
            filterOption={config.filterOption}
          >
            {config.options?.map((option) => (
              <Option 
                key={option.value} 
                value={option.value}
                disabled={option.disabled}
              >
                {option.label}
              </Option>
            ))}
          </Select>
        )

      case 'multiSelect':
        return (
          <Select
            mode={config.mode || 'multiple'}
            placeholder={config.placeholder}
            disabled={config.disabled}
            loading={config.loading}
            allowClear={config.allowClear}
            showSearch={config.showSearch}
            filterOption={config.filterOption}
          >
            {config.options?.map((option) => (
              <Option 
                key={option.value} 
                value={option.value}
                disabled={option.disabled}
              >
                {option.label}
              </Option>
            ))}
          </Select>
        )

      case 'treeSelect':
        return (
          <TreeSelect
            placeholder={config.placeholder}
            disabled={config.disabled}
            loading={config.loading}
            allowClear={config.allowClear}
            showSearch={config.showSearch}
            treeDefaultExpandAll
            treeData={config.treeData}
          />
        )

      case 'radio':
        return (
          <Radio.Group disabled={config.disabled}>
            {config.options?.map((option) => (
              <Radio 
                key={option.value} 
                value={option.value}
                disabled={option.disabled}
              >
                {option.label}
              </Radio>
            ))}
          </Radio.Group>
        )

      case 'checkbox':
        return (
          <Checkbox.Group
            disabled={config.disabled}
            options={config.options}
          />
        )

      case 'date':
        return (
          <DatePicker
            placeholder={config.placeholder}
            disabled={config.disabled}
            style={{ width: '100%' }}
          />
        )

      case 'dateRange':
        return (
          <RangePicker
            placeholder={[config.placeholder || '开始日期', '结束日期']}
            disabled={config.disabled}
            style={{ width: '100%' }}
          />
        )

      default:
        return <Input placeholder={config.placeholder} />
    }
  }

  return (
    <Col span={config.span || 24}>
      <Form.Item
        label={config.label}
        name={config.name}
        rules={config.rules}
        dependencies={config.dependencies}
      >
        {renderField()}
      </Form.Item>
    </Col>
  )
}

interface DynamicFormProps {
  fields: FormFieldConfig[]
  form?: any
  layout?: 'horizontal' | 'vertical' | 'inline'
  initialValues?: Record<string, any>
  dependencies?: Record<string, any>
  gutter?: number
}

export const DynamicForm: React.FC<DynamicFormProps> = ({
  fields,
  form,
  layout = 'vertical',
  initialValues,
  dependencies = {},
  gutter = 16,
}) => {
  return (
    <Form
      form={form}
      layout={layout}
      initialValues={initialValues}
    >
      <Row gutter={gutter}>
        {fields.map((field) => (
          <DynamicFormField
            key={field.name}
            config={field}
            dependencies={dependencies}
          />
        ))}
      </Row>
    </Form>
  )
}
