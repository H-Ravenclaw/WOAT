/**
 * IoT 物模型配置抽屉组件
 */

import React, { useState, useEffect } from 'react'
import { 
  Drawer, 
  Tabs, 
  Table, 
  Button, 
  Space, 
  Tag, 
  Switch,
  Popconfirm,
  Modal,
  Form,
  Input,
  Select,
  Radio,
  InputNumber,
  Row,
  Col,
  Divider,
  message
} from 'antd'
import { 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined,
  QuestionCircleOutlined 
} from '@ant-design/icons'
import { 
  IOT_DATA_TYPES, 
  ATTR_TYPES, 
  TRIGGER_MODES, 
  DEBUG_OPTIONS, 
  FUNC_TYPES 
} from '../../constants/iot'
import { modelAttrApi, modelApiConfig, productApi } from '../../services/api/modules/iot'

interface ModelConfigDrawerProps {
  visible: boolean
  product: any
  onClose: () => void
  zIndex?: number
}

export function ModelConfigDrawer({ 
  visible, 
  product, 
  onClose,
  zIndex = 1001 
}: ModelConfigDrawerProps) {
  const [activeTab, setActiveTab] = useState('attr')
  const [attrList, setAttrList] = useState<any[]>([])
  const [funcList, setFuncList] = useState<any[]>([])
  const [eventList, setEventList] = useState<any[]>([])
  const [resolverList, setResolverList] = useState<string[]>([])
  const [loading, setLoading] = useState(false)

  // Modal states
  const [attrModalVisible, setAttrModalVisible] = useState(false)
  const [funcModalVisible, setFuncModalVisible] = useState(false)
  const [eventModalVisible, setEventModalVisible] = useState(false)
  const [editingItem, setEditingItem] = useState<any>(null)

  // Forms
  const [attrForm] = Form.useForm()
  const [funcForm] = Form.useForm()
  const [eventForm] = Form.useForm()

  // Load data when tab changes
  useEffect(() => {
    if (visible && product) {
      loadData()
    }
  }, [visible, product, activeTab])

  const loadData = async () => {
    if (!product) return
    
    setLoading(true)
    try {
      if (activeTab === 'attr') {
        const res = await modelAttrApi.list({ productId: product.id })
        const data = (res as any).data || res
        setAttrList(Array.isArray(data) ? data : [])
        
        // Load resolvers
        const resolverRes = await productApi.getResolvers()
        let resolverData = (resolverRes as any).data || resolverRes
        if (Array.isArray(resolverData)) {
          setResolverList(
            resolverData.map((r: any) => 
              typeof r === 'string' ? r : (r.value || r.label || r)
            )
          )
        }
      } else if (activeTab === 'func') {
        const res = await modelApiConfig.list({ 
          productId: product.id, 
          type: 'func', 
          protocol: false 
        })
        const data = (res as any).data || res
        setFuncList(Array.isArray(data) ? data : [])
      } else if (activeTab === 'event') {
        const res = await modelApiConfig.list({ 
          productId: product.id, 
          type: 'event', 
          protocol: false 
        })
        const data = (res as any).data || res
        setEventList(Array.isArray(data) ? data : [])
      }
    } catch (error) {
      message.error('加载数据失败')
    } finally {
      setLoading(false)
    }
  }

  // Common CRUD handlers
  const handleAdd = (type: 'attr' | 'func' | 'event') => {
    setEditingItem(null)
    if (type === 'attr') {
      attrForm.resetFields()
      setAttrModalVisible(true)
    } else if (type === 'func') {
      funcForm.resetFields()
      setFuncModalVisible(true)
    } else {
      eventForm.resetFields()
      setEventModalVisible(true)
    }
  }

  const handleEdit = (record: any, type: 'attr' | 'func' | 'event') => {
    setEditingItem(record)
    if (type === 'attr') {
      attrForm.setFieldsValue(record)
      setAttrModalVisible(true)
    } else if (type === 'func') {
      funcForm.setFieldsValue(record)
      setFuncModalVisible(true)
    } else {
      eventForm.setFieldsValue(record)
      setEventModalVisible(true)
    }
  }

  const handleDelete = async (id: any, type: 'attr' | 'func' | 'event') => {
    try {
      if (type === 'attr') {
        await modelAttrApi.delete(id)
      } else {
        await modelApiConfig.delete(id)
      }
      message.success('删除成功')
      loadData()
    } catch (error) {
      message.error('删除失败')
    }
  }

  const handleSave = async (values: any, type: 'attr' | 'func' | 'event', keepOpen = false) => {
    try {
      const data = editingItem 
        ? { ...editingItem, ...values }
        : { ...values, productId: product.id, type: type === 'attr' ? undefined : type }
      
      if (type === 'attr') {
        await (editingItem ? modelAttrApi.update : modelAttrApi.create)(data)
      } else {
        await (editingItem ? modelApiConfig.update : modelApiConfig.create)(data)
      }
      
      message.success('保存成功')
      
      if (!keepOpen) {
        if (type === 'attr') setAttrModalVisible(false)
        else if (type === 'func') setFuncModalVisible(false)
        else setEventModalVisible(false)
        setEditingItem(null)
      }
      
      loadData()
    } catch (error) {
      message.error('保存失败')
    }
  }

  // Attribute columns
  const attrColumns = [
    { title: '属性名称', dataIndex: 'name', key: 'name', width: 150 },
    { title: '属性字段', dataIndex: 'field', key: 'field', width: 150 },
    { title: '数据类型', dataIndex: 'dataType', key: 'dataType', width: 100 },
    { 
      title: '属性类型',
      dataIndex: 'attrType',
      key: 'attrType',
      width: 100,
      render: (text: string) => {
        const type = ATTR_TYPES.find(t => t.value === text)
        return <Tag>{type?.label || text}</Tag>
      }
    },
    { title: '默认值', dataIndex: 'defaultValue', key: 'defaultValue', width: 100 },
    { title: '单位', dataIndex: 'unit', key: 'unit', width: 80 },
    {
      title: '控制属性',
      dataIndex: 'ctrlStatus',
      key: 'ctrlStatus',
      width: 100,
      render: (status: boolean, record: any) => (
        <Switch
          checked={status}
          disabled={record.attrType === 'R' || record.origin === 'Protocol'}
          onChange={async () => {
            try {
              await modelAttrApi.toggleCtrlStatus({ 
                id: record.id, 
                status: !status 
              })
              loadData()
            } catch (error) {
              message.error('更新失败')
            }
          }}
          size="small"
        />
      )
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: (_: any, record: any) => (
        <Space size="small">
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            disabled={record.origin === 'Protocol'}
            onClick={() => handleEdit(record, 'attr')}
          >
            编辑
          </Button>
          <Popconfirm
            title="确认删除？"
            onConfirm={() => handleDelete(record.id, 'attr')}
            disabled={record.origin === 'Protocol'}
          >
            <Button
              type="link"
              size="small"
              danger
              icon={<DeleteOutlined />}
              disabled={record.origin === 'Protocol'}
            >
              删除
            </Button>
          </Popconfirm>
        </Space>
      )
    }
  ]

  // Function/Event columns
  const apiColumns = (type: 'func' | 'event') => [
    { title: type === 'func' ? '功能名称' : '事件名称', dataIndex: 'name', width: 150 },
    { title: '接口代码', dataIndex: 'code', width: 150 },
    { title: '触发方式', dataIndex: 'triggerMode', width: 100 },
    { title: '备注', dataIndex: 'remark', ellipsis: true },
    { 
      title: '操作', 
      key: 'action',
      width: 150,
      render: (_: any, record: any) => (
        <Space size="small">
          <Button type="link" size="small" onClick={() => handleEdit(record, type)}>
            编辑
          </Button>
          <Popconfirm
            title="确认删除？"
            onConfirm={() => handleDelete(record.id, type)}
          >
            <Button type="link" size="small" danger>删除</Button>
          </Popconfirm>
        </Space>
      )
    }
  ]

  return (
    <>
      <Drawer
        title={`物模型配置 - ${product?.code || ''}`}
        placement="bottom"
        height="100%"
        open={visible}
        onClose={onClose}
        zIndex={zIndex}
        push={false}
        extra={
          <span style={{ color: '#fc804a', fontSize: '13px' }}>
            所有修改将在重启产品后生效
          </span>
        }
      >
        <Tabs 
          activeKey={activeTab} 
          onChange={setActiveTab}
          items={[
            {
              key: 'attr',
              label: '属性模型',
              children: (
                <>
                  <div style={{ marginBottom: 16 }}>
                    <Space>
                      <Button 
                        type="primary" 
                        icon={<PlusOutlined />}
                        onClick={() => handleAdd('attr')}
                      >
                        新增属性
                      </Button>
                      <Button onClick={loadData}>刷新</Button>
                    </Space>
                  </div>
                  <Table
                    columns={attrColumns}
                    dataSource={attrList}
                    loading={loading}
                    size="small"
                    rowKey="id"
                    pagination={false}
                  />
                </>
              )
            },
            {
              key: 'func',
              label: '功能模型',
              children: (
                <>
                  <div style={{ marginBottom: 16 }}>
                    <Space>
                      <Button 
                        type="primary" 
                        icon={<PlusOutlined />}
                        onClick={() => handleAdd('func')}
                      >
                        新增功能
                      </Button>
                      <Button onClick={loadData}>刷新</Button>
                    </Space>
                  </div>
                  <Table
                    columns={apiColumns('func')}
                    dataSource={funcList}
                    loading={loading}
                    size="small"
                    rowKey="id"
                    pagination={false}
                  />
                </>
              )
            },
            {
              key: 'event',
              label: '事件模型',
              children: (
                <>
                  <div style={{ marginBottom: 16 }}>
                    <Space>
                      <Button 
                        type="primary" 
                        icon={<PlusOutlined />}
                        onClick={() => handleAdd('event')}
                      >
                        新增事件
                      </Button>
                      <Button onClick={loadData}>刷新</Button>
                    </Space>
                  </div>
                  <Table
                    columns={apiColumns('event')}
                    dataSource={eventList}
                    loading={loading}
                    size="small"
                    rowKey="id"
                    pagination={false}
                  />
                </>
              )
            }
          ]}
        />
      </Drawer>

      {/* Attribute Modal */}
      <AttrEditModal
        visible={attrModalVisible}
        form={attrForm}
        editingItem={editingItem}
        resolverList={resolverList}
        onSave={(values, keepOpen) => handleSave(values, 'attr', keepOpen)}
        onCancel={() => {
          setAttrModalVisible(false)
          setEditingItem(null)
        }}
      />

      {/* Function Modal */}
      <ApiEditModal
        type="func"
        visible={funcModalVisible}
        form={funcForm}
        editingItem={editingItem}
        onSave={(values) => handleSave(values, 'func')}
        onCancel={() => {
          setFuncModalVisible(false)
          setEditingItem(null)
        }}
      />

      {/* Event Modal */}
      <ApiEditModal
        type="event"
        visible={eventModalVisible}
        form={eventForm}
        editingItem={editingItem}
        onSave={(values) => handleSave(values, 'event')}
        onCancel={() => {
          setEventModalVisible(false)
          setEditingItem(null)
        }}
      />
    </>
  )
}

// Attribute Edit Modal Component
interface AttrEditModalProps {
  visible: boolean
  form: any
  editingItem: any
  resolverList: string[]
  onSave: (values: any, keepOpen?: boolean) => void
  onCancel: () => void
}

function AttrEditModal({ visible, form, editingItem, resolverList, onSave, onCancel }: AttrEditModalProps) {
  return (
    <Modal
      title={editingItem ? '编辑物模型属性' : '新增物模型属性'}
      open={visible}
      onCancel={onCancel}
      footer={[
        <Button key="cancel" onClick={onCancel}>取消</Button>,
        <Button key="submit" type="primary" onClick={() => form.submit()}>提交</Button>,
        <Button key="save" onClick={() => {
          form.validateFields().then((values: any) => onSave(values, true))
        }}>
          仅保存 <QuestionCircleOutlined style={{ fontSize: '12px' }} title="数据只做保存, 不关闭窗口" />
        </Button>,
        <Button key="reset" onClick={() => form.resetFields()}>重置</Button>
      ]}
      width={920}
      zIndex={1002}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={onSave}
        initialValues={{
          attrType: 'R',
          dataType: 'string',
          resolver: 'DEFAULT',
          accuracy: 2,
          sort: 0
        }}
      >
        <Row gutter={16}>
          <Col span={8}>
            <Form.Item name="name" label="属性名称" rules={[{ required: true }]}>
              <Input placeholder="请输入属性名称" maxLength={18} />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="field" label="属性字段" rules={[{ required: true }]}>
              <Input placeholder="请输入属性字段" maxLength={36} disabled={!!editingItem?.id} />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="dataType" label="数据类型" rules={[{ required: true }]}>
              <Select placeholder="请选择数据类型" options={IOT_DATA_TYPES} />
            </Form.Item>
          </Col>
        </Row>
        
        <Row gutter={16}>
          <Col span={8}>
            <Form.Item name="attrType" label="属性类型">
              <Radio.Group options={ATTR_TYPES} />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="unit" label="属性单位">
              <Input placeholder="如：℃、%RH" maxLength={18} />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="resolver" label="值解析器" rules={[{ required: true }]}>
              <Select placeholder="请选择解析器">
                {resolverList.map((r: string) => (
                  <Select.Option key={r} value={r}>{r}</Select.Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
        </Row>
        
        <Row gutter={16}>
          <Col span={8}>
            <Form.Item name="accuracy" label="精度/增益">
              <InputNumber min={0} max={5} step={1} style={{ width: '100%' }} />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="defaultValue" label="默认值" shouldUpdate>
              {() => {
                const attrType = form.getFieldValue('attrType')
                return (
                  <Input 
                    placeholder="默认值" 
                    maxLength={430} 
                    disabled={attrType === 'R'}
                  />
                )
              }}
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="sort" label="排序">
              <InputNumber min={0} style={{ width: '100%' }} />
            </Form.Item>
          </Col>
        </Row>
        
        <Row gutter={16}>
          <Col span={24}>
            <Form.Item name="remark" label="属性备注">
              <Input.TextArea placeholder="属性说明" maxLength={64} rows={3} />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  )
}

// API Edit Modal Component (for Function and Event)
interface ApiEditModalProps {
  type: 'func' | 'event'
  visible: boolean
  form: any
  editingItem: any
  onSave: (values: any) => void
  onCancel: () => void
}

function ApiEditModal({ type, visible, form, editingItem, onSave, onCancel }: ApiEditModalProps) {
  const title = type === 'func' ? '功能' : '事件'
  
  return (
    <Modal
      title={editingItem ? `编辑${title}` : `新增${title}`}
      open={visible}
      onCancel={onCancel}
      onOk={() => form.submit()}
      width={920}
      zIndex={1002}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={onSave}
        initialValues={{
          triggerMode: 'passive',
          debug: false
        }}
      >
        <Row gutter={16}>
          <Col span={8}>
            <Form.Item name="name" label={`${title}名称`} rules={[{ required: true }]}>
              <Input placeholder={`请输入${title}名称`} maxLength={18} />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="code" label="接口代码" rules={[{ required: true }]}>
              <Input placeholder="请输入接口代码" maxLength={64} disabled={!!editingItem?.id} />
            </Form.Item>
          </Col>
          <Col span={8}>
            {type === 'func' ? (
              <Form.Item name="funcType" label="功能类型">
                <Radio.Group options={FUNC_TYPES} />
              </Form.Item>
            ) : (
              <Form.Item name="triggerMode" label="触发方式">
                <Radio.Group options={TRIGGER_MODES} disabled />
              </Form.Item>
            )}
          </Col>
        </Row>
        
        <Row gutter={16}>
          {type === 'func' && (
            <Col span={8}>
              <Form.Item name="triggerMode" label="触发方式">
                <Radio.Group options={TRIGGER_MODES} disabled />
              </Form.Item>
            </Col>
          )}
          <Col span={8}>
            <Form.Item name="debug" label="是否调试">
              <Radio.Group options={DEBUG_OPTIONS} />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="direct" label="协议指令">
              <Input placeholder="协议指令代码" />
            </Form.Item>
          </Col>
        </Row>
        
        <Row gutter={16}>
          <Col span={24}>
            <Form.Item name="remark" label={`${title}说明`}>
              <Input.TextArea placeholder={`${title}说明`} maxLength={64} rows={3} />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  )
}

export default ModelConfigDrawer
