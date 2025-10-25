/**
 * 设备分组管理页面
 * 管理设备分组，支持树形结构展示
 */

import React, { useState, useEffect } from 'react'
import { AdminPageWrapper } from '@shared'
import { 
  Button, 
  Space, 
  Card, 
  Tree, 
  Modal, 
  Form, 
  Input, 
  message, 
  Row, 
  Col,
  Tag,
  Badge,
  Popconfirm,
  Empty,
  Spin
} from 'antd'
import { 
  PlusOutlined, 
  FolderOutlined,
  FolderOpenOutlined,
  EditOutlined,
  DeleteOutlined,
  AppstoreAddOutlined,
  TeamOutlined
} from '@ant-design/icons'
import type { DataNode, Key } from 'antd/es/tree'
import './styles.scss'

interface DeviceGroup {
  id: string | number
  name: string
  parentId?: string | number | null
  deviceCount: number
  description?: string
  children?: DeviceGroup[]
}

const DeviceGroupListPage: React.FC = () => {
  const [treeData, setTreeData] = useState<DataNode[]>([])
  const [loading, setLoading] = useState(false)
  const [expandedKeys, setExpandedKeys] = useState<Key[]>([])
  const [selectedKeys, setSelectedKeys] = useState<Key[]>([])
  const [modalVisible, setModalVisible] = useState(false)
  const [form] = Form.useForm()
  const [editingGroup, setEditingGroup] = useState<DeviceGroup | null>(null)
  const [parentGroup, setParentGroup] = useState<DeviceGroup | null>(null)

  // 加载设备分组数据（模拟）
  const loadGroups = async () => {
    setLoading(true)
    try {
      // 模拟数据
      const mockData: DeviceGroup[] = [
        {
          id: 1,
          name: '生产车间',
          deviceCount: 45,
          children: [
            { 
              id: 11, 
              name: '车间A区', 
              parentId: 1, 
              deviceCount: 15,
              children: [
                { id: 111, name: '产线1', parentId: 11, deviceCount: 5 },
                { id: 112, name: '产线2', parentId: 11, deviceCount: 5 },
                { id: 113, name: '产线3', parentId: 11, deviceCount: 5 }
              ]
            },
            { id: 12, name: '车间B区', parentId: 1, deviceCount: 15 },
            { id: 13, name: '车间C区', parentId: 1, deviceCount: 15 }
          ]
        },
        {
          id: 2,
          name: '仓储中心',
          deviceCount: 30,
          children: [
            { id: 21, name: '原料仓库', parentId: 2, deviceCount: 10 },
            { id: 22, name: '成品仓库', parentId: 2, deviceCount: 10 },
            { id: 23, name: '冷链仓库', parentId: 2, deviceCount: 10 }
          ]
        },
        {
          id: 3,
          name: '办公区域',
          deviceCount: 20,
          children: [
            { id: 31, name: '行政楼', parentId: 3, deviceCount: 8 },
            { id: 32, name: '研发中心', parentId: 3, deviceCount: 12 }
          ]
        },
        {
          id: 4,
          name: '室外设备',
          deviceCount: 15,
          description: '室外监控和环境监测设备'
        }
      ]

      const convertToTreeData = (groups: DeviceGroup[]): DataNode[] => {
        return groups.map(group => ({
          key: group.id,
          title: (
            <div className="tree-node-content">
              <Space>
                <span className="group-name">{group.name}</span>
                <Badge count={group.deviceCount} style={{ backgroundColor: '#52c41a' }} />
              </Space>
            </div>
          ),
          icon: group.children ? <FolderOutlined /> : <FolderOpenOutlined />,
          children: group.children ? convertToTreeData(group.children) : undefined,
          data: group // 保存原始数据
        }))
      }

      setTreeData(convertToTreeData(mockData))
      // 默认展开第一层
      setExpandedKeys(mockData.map(g => g.id))
    } catch (error) {
      message.error('加载分组数据失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadGroups()
  }, [])

  // 打开新增/编辑弹窗
  const handleOpenModal = (group?: DeviceGroup, parent?: DeviceGroup) => {
    setEditingGroup(group || null)
    setParentGroup(parent || null)
    
    if (group) {
      form.setFieldsValue(group)
    } else {
      form.resetFields()
      if (parent) {
        form.setFieldValue('parentId', parent.id)
      }
    }
    
    setModalVisible(true)
  }

  // 保存分组
  const handleSave = async () => {
    try {
      const values = await form.validateFields()
      
      // 模拟API调用
      if (editingGroup) {
        message.success('分组更新成功')
      } else {
        message.success('分组创建成功')
      }
      
      setModalVisible(false)
      form.resetFields()
      loadGroups() // 重新加载数据
    } catch (error) {
      // 表单验证失败
    }
  }

  // 删除分组
  const handleDelete = (group: DeviceGroup) => {
    // 模拟API调用
    message.success(`分组 "${group.name}" 已删除`)
    loadGroups()
  }

  // 查找节点数据
  const findNodeData = (key: Key, nodes: DataNode[]): DeviceGroup | null => {
    for (const node of nodes) {
      if (node.key === key) {
        return (node as any).data
      }
      if (node.children) {
        const found = findNodeData(key, node.children)
        if (found) return found
      }
    }
    return null
  }

  // 树节点选择
  const onSelect = (selectedKeys: Key[]) => {
    setSelectedKeys(selectedKeys)
  }

  // 自定义树节点渲染
  const titleRender = (nodeData: DataNode) => {
    const group = (nodeData as any).data as DeviceGroup
    
    return (
      <div className="tree-node-wrapper">
        <div className="tree-node-main">
          <Space>
            {group.children ? <FolderOutlined /> : <FolderOpenOutlined />}
            <span className="node-name">{group.name}</span>
            <Tag color="green" style={{ marginLeft: 8 }}>
              {group.deviceCount} 设备
            </Tag>
          </Space>
        </div>
        <div className="tree-node-actions" onClick={e => e.stopPropagation()}>
          <Space size="small">
            <Button
              type="link"
              size="small"
              icon={<AppstoreAddOutlined />}
              onClick={() => handleOpenModal(undefined, group)}
              title="添加子分组"
            />
            <Button
              type="link"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleOpenModal(group)}
              title="编辑"
            />
            <Popconfirm
              title="确定删除此分组吗？"
              onConfirm={() => handleDelete(group)}
              okText="确定"
              cancelText="取消"
            >
              <Button
                type="link"
                size="small"
                danger
                icon={<DeleteOutlined />}
                title="删除"
              />
            </Popconfirm>
          </Space>
        </div>
      </div>
    )
  }

  // 页面头部操作按钮
  const headerActions = (
    <Space>
      <Button
        type="primary"
        icon={<PlusOutlined />}
        onClick={() => handleOpenModal()}
      >
        新增分组
      </Button>
      <Button
        onClick={() => {
          setExpandedKeys(treeData.map(node => node.key))
        }}
      >
        展开全部
      </Button>
      <Button
        onClick={() => {
          setExpandedKeys([])
        }}
      >
        收起全部
      </Button>
    </Space>
  )

  // 选中分组的详情面板
  const selectedGroup = selectedKeys.length > 0 
    ? findNodeData(selectedKeys[0], treeData)
    : null

  return (
    <AdminPageWrapper
      title="设备分组"
      description="按业务场景和物理位置组织管理设备"
      headerActions={headerActions}
    >
      <Row gutter={16}>
        {/* 左侧：分组树 */}
        <Col span={14}>
          <Card title="分组结构" className="group-tree-card">
            <Spin spinning={loading}>
              {treeData.length > 0 ? (
                <Tree
                  treeData={treeData}
                  expandedKeys={expandedKeys}
                  selectedKeys={selectedKeys}
                  onExpand={setExpandedKeys}
                  onSelect={onSelect}
                  titleRender={titleRender}
                  showLine={{ showLeafIcon: false }}
                  showIcon
                  className="device-group-tree"
                />
              ) : (
                <Empty description="暂无分组数据" />
              )}
            </Spin>
          </Card>
        </Col>

        {/* 右侧：分组详情 */}
        <Col span={10}>
          <Card title="分组详情" className="group-detail-card">
            {selectedGroup ? (
              <div className="group-detail">
                <div className="detail-item">
                  <span className="detail-label">分组名称：</span>
                  <span className="detail-value">{selectedGroup.name}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">设备数量：</span>
                  <Badge 
                    count={selectedGroup.deviceCount} 
                    style={{ backgroundColor: '#52c41a' }} 
                  />
                </div>
                <div className="detail-item">
                  <span className="detail-label">分组ID：</span>
                  <span className="detail-value">{selectedGroup.id}</span>
                </div>
                {selectedGroup.description && (
                  <div className="detail-item">
                    <span className="detail-label">描述信息：</span>
                    <span className="detail-value">{selectedGroup.description}</span>
                  </div>
                )}
                
                <div className="detail-actions">
                  <Space>
                    <Button 
                      type="primary"
                      icon={<TeamOutlined />}
                      onClick={() => {
                        message.info('查看分组设备列表功能开发中')
                      }}
                    >
                      查看设备
                    </Button>
                    <Button
                      icon={<EditOutlined />}
                      onClick={() => handleOpenModal(selectedGroup)}
                    >
                      编辑分组
                    </Button>
                  </Space>
                </div>
              </div>
            ) : (
              <Empty 
                description="请选择一个分组查看详情" 
                image={Empty.PRESENTED_IMAGE_SIMPLE}
              />
            )}
          </Card>
        </Col>
      </Row>

      {/* 新增/编辑弹窗 */}
      <Modal
        title={editingGroup ? '编辑分组' : '新增分组'}
        open={modalVisible}
        onOk={handleSave}
        onCancel={() => setModalVisible(false)}
        width={500}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="name"
            label="分组名称"
            rules={[{ required: true, message: '请输入分组名称' }]}
          >
            <Input placeholder="请输入分组名称" />
          </Form.Item>
          
          {parentGroup && (
            <Form.Item label="父级分组">
              <Input value={parentGroup.name} disabled />
            </Form.Item>
          )}
          
          <Form.Item
            name="description"
            label="描述"
          >
            <Input.TextArea 
              placeholder="请输入分组描述" 
              rows={3}
            />
          </Form.Item>
        </Form>
      </Modal>
    </AdminPageWrapper>
  )
}

export default DeviceGroupListPage
