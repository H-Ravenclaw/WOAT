/**
 * 功能模型编辑Modal（完整版 - 完全参考demo）
 * 核心流程：
 * 1. 加载协议指令列表（含downConfigs/upConfigs模板）
 * 2. 用户选择协议指令时触发apiChange
 * 3. 自动填充下行/上行配置表格
 * 4. 用户在表格中填写value（选择或@提及属性）
 */

import React, { useState, useEffect } from 'react'
import { Modal, Form, Input, Row, Col, Radio, Divider, Tabs, Table, Select, Button, App, AutoComplete, message as antdMessage } from 'antd'
import { protocolApi } from '@shared'
import { TRIGGER_MODE_OPTIONS, DEBUG_OPTIONS, FUNC_TYPE_OPTIONS } from '../../constants'
import type { ModelApi, DirectiveConfig } from '../../types'

interface FunctionModalProps {
  visible: boolean
  editData: ModelApi | null
  productId: string | number
  protocolId?: string | number
  attrList: Array<{ name: string; field: string; remark?: string; dataType?: string }>
  onSave: (values: any) => Promise<void>
  onCancel: () => void
}

export const FunctionModal: React.FC<FunctionModalProps> = ({
  visible,
  editData,
  productId,
  protocolId,
  attrList,
  onSave,
  onCancel
}) => {
  const { message } = App.useApp()
  const [form] = Form.useForm()
  const [apiConfigActiveKey, setApiConfigActiveKey] = useState('down')
  
  // 协议指令列表（包含配置模板）
  const [protocolApis, setProtocolApis] = useState<any[]>([])
  const [selectedApi, setSelectedApi] = useState<any>(null)
  
  // 下行/上行配置
  const [downConfig, setDownConfig] = useState<DirectiveConfig[]>([])
  const [upConfig, setUpConfig] = useState<DirectiveConfig[]>([])

  // 加载协议指令
  useEffect(() => {
    if (visible && protocolId) {
      loadProtocolApis()
    }
  }, [visible, protocolId])

  // 初始化表单
  useEffect(() => {
    if (visible && editData) {
      form.setFieldsValue({
        ...editData,
        productId: editData.productId || productId,
        protocolId: editData.protocolId || protocolId
      })
      
      // 编辑时加载已有配置
      setDownConfig(editData.downConfig || [])
      setUpConfig(editData.upConfig || [])
      
      // 加载协议指令的配置模板（用于显示options）
      if (editData.direct) {
        loadApiConfigTemplate(editData.direct)
      }
    } else if (visible && !editData) {
      form.resetFields()
      form.setFieldsValue({ 
        productId, 
        protocolId,
        triggerMode: 'passive',
        debug: false
      })
      setDownConfig([])
      setUpConfig([])
      setSelectedApi(null)
    }
  }, [visible, editData, form, productId, protocolId])

  // 加载协议指令列表
  const loadProtocolApis = async () => {
    if (!protocolId) return
    
    try {
      const response = await protocolApi.getApis({ id: protocolId, type: 'func' })
      const data = (response as any).data || response
      setProtocolApis(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('加载协议指令失败:', error)
    }
  }

  // 编辑时加载配置模板（用于显示options）
  const loadApiConfigTemplate = async (directCode: string) => {
    const api = protocolApis.find(a => a.code === directCode)
    if (api) {
      // 合并已保存的值和配置模板的options
      mergeConfigWithTemplate(api)
    }
  }

  // 合并配置和模板
  const mergeConfigWithTemplate = (api: any) => {
    if (api.downConfigs && downConfig.length > 0) {
      const merged = downConfig.map((saved, index) => ({
        ...saved,
        options: api.downConfigs[index]?.options || saved.options
      }))
      setDownConfig(merged)
    }
    
    if (api.upConfigs && upConfig.length > 0) {
      const merged = upConfig.map((saved, index) => ({
        ...saved,
        options: api.upConfigs[index]?.options || saved.options
      }))
      setUpConfig(merged)
    }
  }

  /**
   * 核心方法：选择协议指令时触发
   * 参考demo的apiChange实现
   */
  const handleApiChange = (value: string) => {
    const api = protocolApis.find(a => a.code === value)
    if (!api) return
    
    setSelectedApi(api)
    
    // 1. 自动填充基础信息
    form.setFieldsValue({
      remark: api.remark,
      funcType: api.funcType,
      triggerMode: api.triggerMode || 'passive'
    })
    
    // 2. 自动填充下行配置（从downConfigs模板）
    if (api.downConfigs && Array.isArray(api.downConfigs)) {
      const newDownConfig: DirectiveConfig[] = api.downConfigs.map((item: any, index: number) => ({
        protocolAttrField: item.protocolAttrField,
        protocolAttrName: item.attrName,
        protocolDataType: item.dataType,
        dataType: item.dataType,
        options: item.options,
        value: null, // 等待用户填写
        remark: item.remark,
        direction: 'DOWN',
        productId,
        sort: index + 1,
        attrName: item.attrName,
        fieldType: item.fieldType
      }))
      setDownConfig(newDownConfig)
    } else {
      setDownConfig([])
    }
    
    // 3. 自动填充上行配置（从upConfigs模板）
    if (api.upConfigs && Array.isArray(api.upConfigs)) {
      const newUpConfig: DirectiveConfig[] = api.upConfigs.map((item: any, index: number) => ({
        protocolAttrField: item.protocolAttrField,
        protocolAttrName: item.attrName,
        protocolDataType: item.dataType,
        dataType: item.dataType,
        options: item.options,
        value: null, // 等待用户填写
        remark: item.remark,
        direction: 'UP',
        productId,
        sort: index + 1,
        attrName: item.attrName,
        fieldType: item.fieldType
      }))
      setUpConfig(newUpConfig)
    } else {
      setUpConfig([])
    }
  }

  /**
   * 处理配置值变更（下行配置）
   * 支持：Select选择、@提及属性
   */
  const handleDownConfigValueChange = (value: string, index: number, record: DirectiveConfig) => {
    const newConfig = [...downConfig]
    newConfig[index].value = value
    
    // 如果是@提及属性，进行数据类型匹配校验
    if (value && value.startsWith('@')) {
      const attrField = value.substring(1)
      const attr = attrList.find(a => a.field === attrField)
      
      if (attr) {
        // 数据类型匹配检查
        if (record.protocolDataType === 'any') {
          newConfig[index].dataType = attr.dataType || 'any'
        } else if (record.protocolDataType !== attr.dataType) {
          message.warning(`数据类型不匹配(${attr.dataType} -> ${record.protocolDataType})`)
          return
        }
        
        newConfig[index].attrName = attr.name
        newConfig[index].remark = attr.remark || record.remark
      }
    }
    
    setDownConfig(newConfig)
  }

  /**
   * 处理配置值变更（上行配置）
   */
  const handleUpConfigValueChange = (value: string, index: number, record: DirectiveConfig) => {
    const newConfig = [...upConfig]
    newConfig[index].value = value
    
    // 如果是@提及属性
    if (value && value.startsWith('@')) {
      const attrField = value.substring(1)
      const attr = attrList.find(a => a.field === attrField)
      
      if (attr) {
        if (record.protocolDataType === 'any') {
          newConfig[index].dataType = attr.dataType || 'any'
        } else if (record.protocolDataType !== attr.dataType) {
          message.warning(`数据类型不匹配(${attr.dataType} -> ${record.protocolDataType})`)
          newConfig[index].value = undefined
          return
        }
        
        newConfig[index].attrName = attr.name
        ;(newConfig[index] as any).attrField = attr.field
        newConfig[index].remark = attr.remark || record.remark
      }
    }
    
    setUpConfig(newConfig)
  }

  // 下行配置表格列
  const downConfigColumns = [
    { 
      title: '名称', 
      dataIndex: 'protocolAttrName', 
      key: 'protocolAttrName', 
      width: 150 
    },
    { 
      title: '协议属性', 
      dataIndex: 'protocolAttrField', 
      key: 'protocolAttrField', 
      width: 130 
    },
    { 
      title: '数据类型', 
      dataIndex: 'dataType', 
      key: 'dataType', 
      width: 100 
    },
    { 
      title: '配置值', 
      dataIndex: 'value', 
      key: 'value', 
      width: 280,
      render: (text: string, record: DirectiveConfig, index: number) => {
        // 特殊行：寄存器地址始终允许手动输入
        if (record.protocolAttrName === '寄存器地址') {
          return (
            <Input
              value={text}
              onChange={(e) => handleDownConfigValueChange(e.target.value, index, record)}
              placeholder="请输入配置值"
            />
          )
        }

        // 1. 有options：显示Select
        if (record.options && record.options.length > 0) {
          return (
            <Select
              style={{ width: '100%' }}
              value={text}
              options={record.options.map(opt => ({
                label: opt.label,
                value: opt.value
              }))}
              onChange={(value) => handleDownConfigValueChange(value, index, record)}
              placeholder="请选择"
            />
          )
        }
        
        // 2. protocolDataType为any或json：支持@提及属性
        if (record.protocolDataType === 'any' || record.protocolDataType === 'json') {
          return (
            <AutoComplete
              style={{ width: '100%' }}
              value={text}
              options={attrList.map(attr => ({
                label: `@${attr.name} (${attr.field})`,
                value: `@${attr.field}`
              }))}
              onChange={(value) => handleDownConfigValueChange(value, index, record)}
              placeholder="可使用@提及属性"
              filterOption={(inputValue, option) =>
                option?.label?.toString().toLowerCase().includes(inputValue.toLowerCase()) || false
              }
            />
          )
        }
        
        // 3. 其他：只读
        return <span>{text || '-'}</span>
      }
    },
    { 
      title: '备注', 
      dataIndex: 'remark', 
      key: 'remark', 
      width: 200,
      ellipsis: true
    }
  ]

  // 上行配置表格列
  const upConfigColumns = [
    { 
      title: '名称', 
      dataIndex: 'attrName', 
      key: 'attrName', 
      width: 150 
    },
    { 
      title: '协议属性', 
      dataIndex: 'protocolAttrField', 
      key: 'protocolAttrField', 
      width: 130 
    },
    { 
      title: '数据类型', 
      dataIndex: 'dataType', 
      key: 'dataType', 
      width: 100 
    },
    { 
      title: '配置值', 
      dataIndex: 'value', 
      key: 'value', 
      width: 280,
      render: (text: string, record: DirectiveConfig, index: number) => {
        // 上行配置：只有any/json类型才支持@提及
        if (record.protocolDataType !== 'any' && record.protocolDataType !== 'json') {
          return <span>-</span>
        }
        
        return (
          <AutoComplete
            style={{ width: '100%' }}
            value={text}
            options={attrList.map(attr => ({
              label: `@${attr.name} (${attr.field})`,
              value: `@${attr.field}`
            }))}
            onChange={(value) => handleUpConfigValueChange(value, index, record)}
            placeholder="可使用@提及属性"
            filterOption={(inputValue, option) =>
              option?.label?.toString().toLowerCase().includes(inputValue.toLowerCase()) || false
            }
          />
        )
      }
    },
    { 
      title: '备注', 
      dataIndex: 'remark', 
      key: 'remark', 
      width: 200,
      ellipsis: true
    }
  ]

  /**
   * 提交前验证（参考demo的apiConfigResolve）
   */
  const validateConfig = (): boolean => {
    // 验证下行配置
    for (let i = 0; i < downConfig.length; i++) {
      const item = downConfig[i]
      if (!item.value) {
        message.warning(`下行配置项[${item.protocolAttrName}]必填`)
        return false
      }
    }
    
    // 验证上行配置（only any类型需要填写）
    for (let i = 0; i < upConfig.length; i++) {
      const item = upConfig[i]
      if (item.protocolDataType === 'any' && !item.value) {
        message.warning(`上行配置项[${item.protocolAttrName}]值必填`)
        return false
      }
    }
    
    return true
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      
      // 配置验证
      if (!validateConfig()) {
        return
      }
      
      const submitData = {
        ...values,
        downConfig,
        upConfig,
        type: 'func'
      }
      
      await onSave(submitData)
      form.resetFields()
      setDownConfig([])
      setUpConfig([])
    } catch (error) {
      console.error('表单验证失败:', error)
    }
  }

  const handleCancel = () => {
    form.resetFields()
    setDownConfig([])
    setUpConfig([])
    setSelectedApi(null)
    onCancel()
  }

  return (
    <Modal
      title={editData?.id ? '编辑功能' : '新增功能'}
      open={visible}
      onCancel={handleCancel}
      width={920}
      zIndex={1002}
      footer={[
        <Button key="cancel" onClick={handleCancel}>
          取消
        </Button>,
        <Button key="submit" type="primary" onClick={handleSubmit}>
          提交
        </Button>,
        <Button key="reset" onClick={() => {
          form.resetFields()
          setDownConfig([])
          setUpConfig([])
        }}>
          重置
        </Button>
      ]}
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          triggerMode: 'passive',
          debug: false
        }}
      >
        <Divider style={{ marginTop: 0, marginBottom: 16 }} dashed>功能配置</Divider>
        
        <Row gutter={16}>
          <Col span={8}>
            <Form.Item name="name" label="功能名称" rules={[{ required: true, message: '请输入功能名称' }]}>
              <Input placeholder="请输入功能名称" maxLength={18} />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item 
              name="code" 
              label="接口代码" 
              rules={[
                { required: true, message: '请输入接口代码' },
                { pattern: /^[A-Za-z][A-Za-z0-9-_]{5,}$/, message: '需以字母开头，至少6位，仅限字母/数字/-/_' }
              ]}
            >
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
            <Form.Item name="direct" label="协议指令" rules={[{ required: true, message: '请选择协议指令' }]}>
              <Select
                placeholder="请选择协议指令"
                options={protocolApis.map(api => ({
                  label: api.name,
                  value: api.code
                }))}
                onChange={handleApiChange}
                disabled={!!editData?.id}
              />
            </Form.Item>
          </Col>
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
        </Row>
        
        <Row gutter={16}>
          <Col span={24}>
            <Form.Item name="remark" label="功能说明">
              <Input.TextArea placeholder="功能说明" maxLength={64} rows={2} />
            </Form.Item>
          </Col>
        </Row>

        <Divider dashed>指令配置(可用@提及属性)</Divider>
        
        <Tabs
          activeKey={apiConfigActiveKey}
          onChange={setApiConfigActiveKey}
          style={{ width: '100%' }}
          items={[
            {
              key: 'down',
              label: '下行配置',
              children: (
                <Table
                  columns={downConfigColumns}
                  dataSource={downConfig}
                  pagination={false}
                  size="small"
                  scroll={{ x: 870 }}
                  rowKey={(record) => `down_${record.protocolAttrField || Math.random()}`}
                  locale={{ emptyText: '请选择协议指令' }}
                />
              )
            },
            {
              key: 'up',
              label: '上行配置',
              children: (
                <Table
                  columns={upConfigColumns}
                  dataSource={upConfig}
                  pagination={false}
                  size="small"
                  scroll={{ x: 870 }}
                  rowKey={(record) => `up_${record.protocolAttrField || Math.random()}`}
                  locale={{ emptyText: '请选择协议指令' }}
                />
              )
            }
          ]}
        />
      </Form>
    </Modal>
  )
}
