/**
 * 功能模型编辑Modal（完整版 - 参考demo）
 * 包含基础配置和指令配置（下行/上行）
 */

import React, { useState, useEffect } from 'react'
import { Modal, Form, Input, Row, Col, Radio, Divider, Tabs, Table, Select, Button, App, AutoComplete } from 'antd'
import { TRIGGER_MODE_OPTIONS, DEBUG_OPTIONS, FUNC_TYPE_OPTIONS } from '../../constants'
import type { ModelApi, DirectiveConfig } from '../../types'

interface FunctionModalProps {
  visible: boolean
  editData: ModelApi | null
  protocolId?: string | number
  attrList: Array<{ name: string; field: string; remark?: string }>
  onSave: (values: any) => Promise<void>
  onCancel: () => void
}

export const FunctionModal: React.FC<FunctionModalProps> = ({
  visible,
  editData,
  protocolId,
  attrList,
  onSave,
  onCancel
}) => {
  const { message } = App.useApp()
  const [form] = Form.useForm()
  const [apiConfigActiveKey, setApiConfigActiveKey] = useState('down')
  const [protocolApis, setProtocolApis] = useState<any[]>([])
  const [downConfig, setDownConfig] = useState<DirectiveConfig[]>([])
  const [upConfig, setUpConfig] = useState<DirectiveConfig[]>([])

  // 当编辑数据变化时，更新表单
  useEffect(() => {
    if (visible && editData) {
      form.setFieldsValue({
        ...editData,
        protocolId: editData.protocolId || protocolId
      })
      setDownConfig(editData.downConfig || [])
      setUpConfig(editData.upConfig || [])
    } else if (visible && !editData) {
      form.resetFields()
      form.setFieldsValue({ protocolId })
      setDownConfig([])
      setUpConfig([])
    }
  }, [visible, editData, form, protocolId])

  // 加载协议指令列表
  useEffect(() => {
    if (visible && protocolId) {
      loadProtocolApis()
    }
  }, [visible, protocolId])

  const loadProtocolApis = async () => {
    try {
      // 这里应该调用API加载协议指令
      // const response = await modelApiConfig.getProtocolApis(protocolId, 'func')
      // setProtocolApis(response.data || [])
      
      // 临时模拟数据
      setProtocolApis([])
    } catch (error) {
      console.error('加载协议指令失败:', error)
    }
  }

  const handleApiChange = (value: string) => {
    // 当选择协议指令时，加载对应的配置
    const selectedApi = protocolApis.find(api => api.code === value)
    if (selectedApi) {
      setDownConfig(selectedApi.downConfig || [])
      setUpConfig(selectedApi.upConfig || [])
      form.setFieldsValue({
        triggerMode: selectedApi.triggerMode || 'passive'
      })
    }
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      const submitData = {
        ...values,
        downConfig,
        upConfig,
        type: 'func'
      }
      await onSave(submitData)
      form.resetFields()
    } catch (error) {
      console.error('表单验证失败:', error)
    }
  }

  const handleCancel = () => {
    form.resetFields()
    setDownConfig([])
    setUpConfig([])
    onCancel()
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
        if (record.options && record.options.length > 0) {
          return (
            <Select
              style={{ width: '100%' }}
              value={text}
              options={record.options}
              onChange={(value) => {
                const newConfig = [...downConfig]
                newConfig[index].value = value
                setDownConfig(newConfig)
              }}
            />
          )
        } else if (record.protocolDataType === 'any' || record.protocolDataType === 'json') {
          return (
            <AutoComplete
              style={{ width: '100%' }}
              value={text}
              options={attrList.map(attr => ({
                label: `@${attr.name} (${attr.field})`,
                value: `@${attr.field}`
              }))}
              onChange={(value) => {
                const newConfig = [...downConfig]
                newConfig[index].value = value
                setDownConfig(newConfig)
              }}
              placeholder="可使用@提及属性"
            />
          )
        }
        return <span>{text || '-'}</span>
      }
    },
    { 
      title: '备注', 
      dataIndex: 'remark', 
      key: 'remark', 
      width: 200 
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
            onChange={(value) => {
              const newConfig = [...upConfig]
              newConfig[index].value = value
              setUpConfig(newConfig)
            }}
            placeholder="可使用@提及属性"
          />
        )
      }
    },
    { 
      title: '备注', 
      dataIndex: 'remark', 
      key: 'remark', 
      width: 200 
    }
  ]

  return (
    <Modal
      title={editData?.id ? '编辑功能' : '新增功能'}
      open={visible}
      onCancel={handleCancel}
      onOk={handleSubmit}
      width={920}
      zIndex={1002}
      footer={[
        <Button key="cancel" onClick={handleCancel}>
          取消
        </Button>,
        <Button key="submit" type="primary" onClick={handleSubmit}>
          提交
        </Button>,
        <Button key="reset" onClick={() => form.resetFields()}>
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
        <Divider style={{ marginBottom: 2 }} dashed>功能配置</Divider>
        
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
                  rowKey={(record, index) => `down_${index}`}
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
                  rowKey={(record, index) => `up_${index}`}
                />
              )
            }
          ]}
        />
      </Form>
    </Modal>
  )
}
