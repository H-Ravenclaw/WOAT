/**
 * 协议管理页面
 * 管理IoT设备通信协议配置
 */

import React, { useState } from 'react'
import { SmartCrudPage, AdminPageWrapper } from '@shared'
import { 
  Button, 
  Space, 
  Tag, 
  Modal, 
  Descriptions, 
  Tabs, 
  Table,
  Upload,
  message 
} from 'antd'
import { 
  PlusOutlined, 
  ReloadOutlined,
  SettingOutlined,
  UploadOutlined,
  ApiOutlined,
  CodeOutlined
} from '@ant-design/icons'
import type { BaseEntity, TableColumn, FormFieldConfig, SearchFieldConfig } from '@shared'
import { showErrorMessage } from '@/shared'

interface Protocol extends BaseEntity {
  name: string
  code: string
  version: string
  type: 'tcp' | 'mqtt' | 'http' | 'modbus'
  ctrlMode: 'common' | 'point' | 'batch'
  implMode: 'jar' | 'internal' | 'custom'
  connectionType: 'server' | 'client'
  gatewayType: 'direct' | 'gateway'
  jarPath?: string
  remark?: string
  attrs?: any[]
  funcApis?: any[]
  eventApis?: any[]
}

const columns: TableColumn<Protocol>[] = [
  {
    key: 'name',
    title: '协议名称',
    dataIndex: 'name',
    width: 180
  },
  {
    key: 'code',
    title: '协议代码',
    dataIndex: 'code',
    width: 150,
    render: (text: string) => (
      <Tag color="blue" icon={<CodeOutlined />}>
        {text}
      </Tag>
    )
  },
  {
    key: 'version',
    title: '版本',
    dataIndex: 'version',
    width: 100
  },
  {
    key: 'type',
    title: '传输协议',
    dataIndex: 'type',
    width: 120,
    render: (text: string) => {
      const typeMap: Record<string, { color: string; text: string }> = {
        tcp: { color: 'purple', text: 'TCP' },
        mqtt: { color: 'green', text: 'MQTT' },
        http: { color: 'blue', text: 'HTTP' },
        modbus: { color: 'orange', text: 'Modbus' }
      }
      const config = typeMap[text] || { color: 'default', text: text }
      return <Tag color={config.color}>{config.text}</Tag>
    }
  },
  {
    key: 'ctrlMode',
    title: '操控方式',
    dataIndex: 'ctrlMode',
    width: 120,
    render: (text: string) => {
      const modeMap: Record<string, string> = {
        common: '通用控制',
        point: '点位控制',
        batch: '批量控制'
      }
      return modeMap[text] || text
    }
  },
  {
    key: 'implMode',
    title: '实现方式',
    dataIndex: 'implMode',
    width: 120,
    render: (text: string) => {
      const modeMap: Record<string, { color: string; text: string }> = {
        jar: { color: 'gold', text: 'JAR包' },
        internal: { color: 'green', text: '内置' },
        custom: { color: 'blue', text: '自定义' }
      }
      const config = modeMap[text] || { color: 'default', text: text }
      return <Tag color={config.color}>{config.text}</Tag>
    }
  },
  {
    key: 'remark',
    title: '备注',
    dataIndex: 'remark',
    ellipsis: true
  }
]

const searchFields: SearchFieldConfig[] = [
  {
    name: 'name',
    label: '协议名称',
    type: 'input',
    placeholder: '请输入协议名称'
  },
  {
    name: 'code',
    label: '协议代码',
    type: 'input',
    placeholder: '请输入协议代码'
  },
  {
    name: 'type',
    label: '传输协议',
    type: 'select',
    options: [
      { label: 'TCP', value: 'tcp' },
      { label: 'MQTT', value: 'mqtt' },
      { label: 'HTTP', value: 'http' },
      { label: 'Modbus', value: 'modbus' }
    ]
  },
  {
    name: 'ctrlMode',
    label: '操控方式',
    type: 'select',
    options: [
      { label: '通用控制', value: 'common' },
      { label: '点位控制', value: 'point' },
      { label: '批量控制', value: 'batch' }
    ]
  }
]

const formFields: FormFieldConfig[] = [
  {
    name: 'name',
    label: '协议名称',
    type: 'input',
    required: true,
    rules: [{ required: true, message: '请输入协议名称' }]
  },
  {
    name: 'code',
    label: '协议代码',
    type: 'input',
    required: true,
    rules: [
      { required: true, message: '请输入协议代码' },
      { pattern: /^[a-zA-Z][a-zA-Z0-9_-]*$/, message: '协议代码只能包含字母、数字、下划线和连字符，且以字母开头' }
    ],
    tooltip: '协议的唯一标识，请使用字母、数字、下划线和连字符'
  },
  {
    name: 'version',
    label: '版本号',
    type: 'input',
    required: true,
    placeholder: '如：1.0.0'
  },
  {
    name: 'implMode',
    label: '实现方式',
    type: 'select',
    required: true,
    options: [
      { label: 'JAR包', value: 'jar' },
      { label: '内置协议', value: 'internal' },
      { label: '自定义', value: 'custom' }
    ]
  },
  {
    name: 'type',
    label: '传输协议',
    type: 'select',
    required: true,
    options: [
      { label: 'TCP', value: 'tcp' },
      { label: 'MQTT', value: 'mqtt' },
      { label: 'HTTP', value: 'http' },
      { label: 'Modbus', value: 'modbus' }
    ]
  },
  {
    name: 'ctrlMode',
    label: '操控方式',
    type: 'select',
    required: true,
    options: [
      { label: '通用控制', value: 'common' },
      { label: '点位控制', value: 'point' },
      { label: '批量控制', value: 'batch' }
    ]
  },
  {
    name: 'connectionType',
    label: '连接类型',
    type: 'select',
    required: true,
    options: [
      { label: '服务端', value: 'server' },
      { label: '客户端', value: 'client' }
    ]
  },
  {
    name: 'gatewayType',
    label: '设备类型',
    type: 'select',
    required: true,
    options: [
      { label: '设备直连', value: 'direct' },
      { label: '边缘网关', value: 'gateway' }
    ]
  },
  {
    name: 'remark',
    label: '备注',
    type: 'textarea',
    rows: 3
  }
]

const ProtocolListPage: React.FC = () => {
  const [selectedProtocol, setSelectedProtocol] = useState<Protocol | null>(null)
  const [configVisible, setConfigVisible] = useState(false)
  const [activeTab, setActiveTab] = useState('attr')

  // 协议配置
  const handleConfig = (record: Protocol) => {
    setSelectedProtocol(record)
    setConfigVisible(true)
  }

  // 上传JAR文件
  const handleJarUpload = (info: any) => {
    if (info.file.status === 'done') {
      message.success(`${info.file.name} 上传成功`)
    } else if (info.file.status === 'error') {
      showErrorMessage(message, info.file.error || null, `${info.file.name} 上传失败`)
    }
  }

  // 自定义操作列
  const customActionRender = (record: Protocol) => (
    <Space size="small">
      <Button
        type="link"
        size="small"
        icon={<SettingOutlined />}
        onClick={() => handleConfig(record)}
      >
        配置
      </Button>
    </Space>
  )

  // 协议属性列
  const attrColumns = [
    { title: '属性名称', dataIndex: 'name', key: 'name' },
    { title: '属性字段', dataIndex: 'field', key: 'field' },
    { title: '数据类型', dataIndex: 'dataType', key: 'dataType' },
    { title: '默认值', dataIndex: 'defaultValue', key: 'defaultValue' },
    { title: '说明', dataIndex: 'description', key: 'description' }
  ]

  // 功能协议列
  const apiColumns = [
    { title: '功能名称', dataIndex: 'name', key: 'name' },
    { title: '功能代码', dataIndex: 'code', key: 'code' },
    { title: '请求方式', dataIndex: 'method', key: 'method' },
    { title: '接口地址', dataIndex: 'url', key: 'url' },
    { title: '说明', dataIndex: 'description', key: 'description' }
  ]

  // 事件协议列
  const eventColumns = [
    { title: '事件名称', dataIndex: 'name', key: 'name' },
    { title: '事件代码', dataIndex: 'code', key: 'code' },
    { title: '触发条件', dataIndex: 'trigger', key: 'trigger' },
    { title: '说明', dataIndex: 'description', key: 'description' }
  ]

  return (
    <AdminPageWrapper 
      title="协议管理" 
      description="管理IoT设备通信协议和报文格式"
    >
      <SmartCrudPage<Protocol>
        title=""
        endpoint="/iot/protocol"
        columns={columns}
        searchFields={searchFields}
        formFields={formFields}
        customActionRender={customActionRender}
        api={{
          list: '/iot/protocol/view',
          create: '/iot/protocol/add',
          update: '/iot/protocol/edit',
          delete: '/iot/protocol/del'
        }}
      />

      {/* 协议配置弹窗 */}
      <Modal
        title="协议配置"
        open={configVisible}
        onCancel={() => setConfigVisible(false)}
        footer={null}
        width={1000}
      >
        {selectedProtocol && (
          <div>
            <Descriptions bordered size="small" column={{ xs: 1, sm: 2, md: 3 }}>
              <Descriptions.Item label="协议名称">{selectedProtocol.name}</Descriptions.Item>
              <Descriptions.Item label="协议代码">{selectedProtocol.code}</Descriptions.Item>
              <Descriptions.Item label="版本号">{selectedProtocol.version}</Descriptions.Item>
              <Descriptions.Item label="传输协议">{selectedProtocol.type}</Descriptions.Item>
              <Descriptions.Item label="控制方式">{selectedProtocol.ctrlMode}</Descriptions.Item>
              <Descriptions.Item label="实现方式">{selectedProtocol.implMode}</Descriptions.Item>
              <Descriptions.Item label="备注" span={3}>{selectedProtocol.remark}</Descriptions.Item>
            </Descriptions>

            <Tabs activeKey={activeTab} onChange={setActiveTab} style={{ marginTop: 16 }}>
              <Tabs.TabPane tab="协议属性" key="attr">
                <Table
                  columns={attrColumns}
                  dataSource={selectedProtocol.attrs || []}
                  size="small"
                  rowKey="field"
                  pagination={false}
                />
              </Tabs.TabPane>
              <Tabs.TabPane tab="功能协议" key="func">
                <Table
                  columns={apiColumns}
                  dataSource={selectedProtocol.funcApis || []}
                  size="small"
                  rowKey="code"
                  pagination={false}
                />
              </Tabs.TabPane>
              <Tabs.TabPane tab="事件协议" key="event">
                <Table
                  columns={eventColumns}
                  dataSource={selectedProtocol.eventApis || []}
                  size="small"
                  rowKey="code"
                  pagination={false}
                />
              </Tabs.TabPane>
            </Tabs>

            {selectedProtocol.implMode === 'jar' && (
              <div style={{ marginTop: 16 }}>
                <Upload
                  accept=".jar"
                  onChange={handleJarUpload}
                  showUploadList={false}
                >
                  <Button icon={<UploadOutlined />}>上传JAR文件</Button>
                </Upload>
                {selectedProtocol.jarPath && (
                  <div style={{ marginTop: 8, color: '#666' }}>
                    当前JAR文件：{selectedProtocol.jarPath}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </Modal>
    </AdminPageWrapper>
  )
}

export default ProtocolListPage
