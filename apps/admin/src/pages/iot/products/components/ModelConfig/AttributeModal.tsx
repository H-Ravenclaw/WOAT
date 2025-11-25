/**
 * 物模型属性编辑Modal
 */

import React, { useState, useEffect } from 'react'
import { Modal, Form, Input, InputNumber, Select, Row, Col, Radio, Divider, Button, Space, Table, message, Popconfirm } from 'antd'
import { QuestionCircleOutlined, PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import { modelAttrApi } from '@shared'
import { showErrorMessage } from '@/shared'
import { DATA_TYPE_OPTIONS, ATTR_TYPE_OPTIONS } from '../../constants'
import type { ModelAttribute } from '../../types'

interface AttrDictValue {
  id?: string | number
  dictName: string
  dictValue: string
  path?: string
  modelAttrId?: string | number
}

interface AttributeModalProps {
  visible: boolean
  editData: ModelAttribute | null
  resolverList: string[]
  onSave: (values: any, keepOpen?: boolean) => Promise<void>
  onCancel: () => void
}

export const AttributeModal: React.FC<AttributeModalProps> = ({
  visible,
  editData,
  resolverList,
  onSave,
  onCancel
}) => {
  const [form] = Form.useForm()
  const [dictForm] = Form.useForm()
  const [dictList, setDictList] = useState<AttrDictValue[]>([])
  const [dictModalVisible, setDictModalVisible] = useState(false)
  const [dictEditData, setDictEditData] = useState<AttrDictValue | null>(null)
  const [loadingDict, setLoadingDict] = useState(false)

  // 当编辑数据变化时，更新表单
  useEffect(() => {
    if (visible && editData) {
      form.setFieldsValue(editData)
      if (editData.id) {
        loadDictList(editData.id)
      }
    } else if (visible && !editData) {
      form.resetFields()
      setDictList([])
    }
  }, [visible, editData, form])

  // 加载属性字典列表
  const loadDictList = async (modelAttrId: string | number) => {
    try {
      setLoadingDict(true)
      const response = await modelAttrApi.getDictList({ modelAttrId })
      setDictList(response.data || [])
    } catch (error) {
      console.error('加载属性字典失败:', error)
      setDictList([])
    } finally {
      setLoadingDict(false)
    }
  }

  // 打开字典编辑弹窗
  const handleAddDict = () => {
    if (!editData?.id) {
      message.warning('请先保存属性')
      return
    }
    dictForm.resetFields()
    setDictEditData(null)
    setDictModalVisible(true)
  }

  // 编辑字典
  const handleEditDict = (record: AttrDictValue) => {
    dictForm.setFieldsValue(record)
    setDictEditData(record)
    setDictModalVisible(true)
  }

  // 保存字典
  const handleSaveDict = async (values: any) => {
    try {
      const data = {
        ...values,
        modelAttrId: editData?.id,
        id: dictEditData?.id
      }
      await modelAttrApi.saveDict(data)
      message.success('保存成功')
      setDictModalVisible(false)
      dictForm.resetFields()
      setDictEditData(null)
      if (editData?.id) {
        await loadDictList(editData.id)
      }
    } catch (error) {
      showErrorMessage(message, error, '保存失败')
    }
  }

  // 删除字典
  const handleDeleteDict = async (id: string | number) => {
    try {
      await modelAttrApi.deleteDict(id)
      message.success('删除成功')
      if (editData?.id) {
        await loadDictList(editData.id)
      }
    } catch (error) {
      showErrorMessage(message, error, '删除失败')
    }
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      await onSave(values, false)
      form.resetFields()
    } catch (error) {
      console.error('表单验证失败:', error)
    }
  }

  const handleSaveOnly = async () => {
    try {
      const values = await form.validateFields()
      await onSave(values, true)
    } catch (error) {
      console.error('表单验证失败:', error)
    }
  }

  const handleCancel = () => {
    form.resetFields()
    onCancel()
  }

  return (
    <Modal
      title={editData?.id ? '编辑物模型属性' : '新增物模型属性'}
      open={visible}
      onCancel={handleCancel}
      footer={[
        <Button key="cancel" onClick={handleCancel}>
          取消
        </Button>,
        <Button key="submit" type="primary" onClick={handleSubmit}>
          提交
        </Button>,
        <Button key="save" onClick={handleSaveOnly}>
          仅保存 <QuestionCircleOutlined style={{ fontSize: '12px' }} title="数据只做保存, 不关闭窗口" />
        </Button>,
        <Button key="reset" onClick={() => form.resetFields()}>
          重置
        </Button>
      ]}
      width={920}
      zIndex={1002}
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          attrType: 'R',
          dataType: 'string',
          resolver: 'DEFAULT',
        }}
      >
        <Row gutter={16}>
          <Col span={8}>
            <Form.Item name="name" label="属性名称" rules={[{ required: true, message: '请输入属性名称' }]}>
              <Input placeholder="请输入属性名称" maxLength={18} />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="field" label="属性字段" rules={[{ required: true, message: '请输入属性字段' }]}>
              <Input placeholder="请输入属性字段" maxLength={36} disabled={!!editData?.id} />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="dataType" label="数据类型" rules={[{ required: true }]}>
              <Select placeholder="请选择数据类型" options={DATA_TYPE_OPTIONS} />
            </Form.Item>
          </Col>
        </Row>
        
        <Row gutter={16}>
          <Col span={8}>
            <Form.Item name="attrType" label="属性类型">
              <Radio.Group options={ATTR_TYPE_OPTIONS} />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name="unit"
              label="属性单位"
              rules={[{ required: true, message: '请输入属性单位' }]}
            >
              <Input placeholder="如：℃、%RH" maxLength={18} />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="resolver" label="值解析器" rules={[{ required: true }]}>
              <Select placeholder="请选择解析器">
                {resolverList.map(resolver => (
                  <Select.Option key={resolver} value={resolver}>
                    {resolver === 'DEFAULT' ? '默认' : resolver}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
        </Row>
        
        <Row gutter={16}>
          <Col span={8}>
            <Form.Item label="精度 / 增益">
              <Space.Compact style={{ width: '100%' }}>
                <Form.Item name="accuracy" noStyle>
                  <InputNumber min={0} max={5} step={1} placeholder="精度" style={{ width: '50%' }} />
                </Form.Item>
                <Form.Item name="gain" noStyle>
                  <InputNumber min={0} step={0.1} placeholder="增益" style={{ width: '50%' }} />
                </Form.Item>
              </Space.Compact>
            </Form.Item>
          </Col>
          <Col span={16}>
            <Form.Item shouldUpdate={(prevValues, currentValues) => prevValues.attrType !== currentValues.attrType} noStyle>
              {() => {
                const attrType = form.getFieldValue('attrType')
                return (
                  <Form.Item name="defaultValue" label="默认值">
                    <Input 
                      placeholder="默认值" 
                      maxLength={430} 
                      disabled={attrType === 'R'}
                      style={attrType === 'R' ? { 
                        backgroundColor: '#f5f5f5',
                        color: 'rgba(0, 0, 0, 0.25)',
                        cursor: 'not-allowed',
                        border: '1px solid #d9d9d9'
                      } : undefined}
                    />
                  </Form.Item>
                )
              }}
            </Form.Item>
          </Col>
        </Row>
        
        <Row gutter={16}>
          <Col span={24}>
            <Form.Item name="remark" label="属性备注">
              <Input.TextArea placeholder="属性说明" maxLength={64} rows={2} />
            </Form.Item>
          </Col>
        </Row>
        
        <Divider dashed>属性值配置(适用于枚举或者json类型)</Divider>
        
        {/* 属性字典配置区域 */}
        <div style={{ marginBottom: 16 }}>
          <Space>
            <Button 
              type="primary"
              size="small"
              icon={<PlusOutlined />}
              onClick={handleAddDict}
              disabled={!editData?.id}
            >
              新增属性值
            </Button>
            {!editData?.id && (
              <span style={{ color: 'rgba(168,168,168,0.44)', fontSize: '13px' }}>
                先保存数据后才能新增
              </span>
            )}
          </Space>
        </div>
        
        {editData?.id && (
          <Table
            columns={[
              { 
                title: '名称', 
                dataIndex: 'dictName', 
                key: 'dictName', 
                width: 150 
              },
              { 
                title: '值', 
                dataIndex: 'dictValue', 
                key: 'dictValue', 
                width: 150 
              },
              { 
                title: '路径', 
                dataIndex: 'path', 
                key: 'path', 
                width: 200,
                render: (text: string) => text || '-'
              },
              { 
                title: '操作', 
                key: 'action',
                width: 150,
                render: (_: any, record: AttrDictValue) => (
                  <Space size="small">
                    <Button 
                      type="link" 
                      size="small"
                      icon={<EditOutlined />}
                      onClick={() => handleEditDict(record)}
                    >
                      修改
                    </Button>
                    <Popconfirm
                      title="确认删除此属性值？"
                      onConfirm={() => handleDeleteDict(record.id!)}
                    >
                      <Button 
                        type="link" 
                        size="small" 
                        danger
                        icon={<DeleteOutlined />}
                      >
                        删除
                      </Button>
                    </Popconfirm>
                  </Space>
                )
              }
            ]}
            dataSource={dictList}
            size="small"
            pagination={false}
            loading={loadingDict}
          />
        )}
      </Form>

      {/* 属性字典值编辑弹窗 */}
      <Modal
        title={dictEditData?.id ? '编辑属性值' : '新增属性值'}
        open={dictModalVisible}
        onCancel={() => {
          setDictModalVisible(false)
          dictForm.resetFields()
          setDictEditData(null)
        }}
        onOk={() => dictForm.submit()}
        width={600}
        zIndex={1003}
      >
        <Form
          form={dictForm}
          layout="vertical"
          onFinish={handleSaveDict}
        >
          <Form.Item 
            name="dictName" 
            label="名称" 
            rules={[{ required: true, message: '请输入名称' }]}
          >
            <Input placeholder="请输入名称" maxLength={50} />
          </Form.Item>
          
          <Form.Item 
            name="dictValue" 
            label="值" 
            rules={[{ required: true, message: '请输入值' }]}
          >
            <Input placeholder="请输入值" maxLength={200} />
          </Form.Item>
          
          <Form.Item 
            name="path" 
            label="路径"
            tooltip="JSON路径，用于解析复杂对象，如：data.temperature"
          >
            <Input placeholder="请输入路径（可选）" maxLength={200} />
          </Form.Item>
        </Form>
      </Modal>
    </Modal>
  )
}
