/**
 * 设备分组管理页面
 * 管理设备分组，支持树形结构展示
 * 对应 demo 项目的 iot/deviceGroup 功能
 */

import React, { useState, useEffect } from 'react'
import { AdminPageWrapper, deviceGroupApi, MapSelector, AssignUserModal } from '@shared'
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
  Popconfirm,
  Empty,
  Spin,
  TreeSelect
} from 'antd'
import { 
  PlusOutlined, 
  FolderOutlined,
  FolderOpenOutlined,
  EditOutlined,
  DeleteOutlined,
  AppstoreAddOutlined,
  ReloadOutlined,
  EnvironmentOutlined,
  UserOutlined
} from '@ant-design/icons'
import type { DataNode } from 'antd/es/tree'
import type { Key } from 'react'
import { PermissionButton, PermissionWrapper } from '@/components/PermissionButton'
import { showErrorMessage } from '@/shared'
import './styles.scss'

interface DeviceGroup {
  id: string | number
  name: string
  pid?: string | number | null  // 父级ID（后端字段）
  address?: string
  lon?: number                   // 经度
  lat?: number                   // 纬度
  remark?: string
  deviceCount?: number           // 设备数量（可选）
  tenantName?: string
  userName?: string
  createBy?: string | number | null
  createTime?: string
  children?: DeviceGroup[]
}

const DeviceGroupListPage: React.FC = () => {
  const [treeData, setTreeData] = useState<DataNode[]>([])
  const [rawTreeData, setRawTreeData] = useState<DeviceGroup[]>([]) // 原始树数据
  const [loading, setLoading] = useState(false)
  const [expandedKeys, setExpandedKeys] = useState<Key[]>([])
  const [selectedKeys, setSelectedKeys] = useState<Key[]>([])
  const [modalVisible, setModalVisible] = useState(false)
  const [form] = Form.useForm()
  const [editingGroup, setEditingGroup] = useState<DeviceGroup | null>(null)
  const [parentGroup, setParentGroup] = useState<DeviceGroup | null>(null)
  const [assignUserVisible, setAssignUserVisible] = useState(false)

  // 地图选择器状态
  const [mapVisible, setMapVisible] = useState(false)
  const [mapCenter, setMapCenter] = useState<[number, number]>([117.964498, 24.510099])

  // 加载设备分组数据
  const loadGroups = async () => {
    setLoading(true)
    try {
      const response = await deviceGroupApi.getTree()
      
      if (response.success && response.data) {
        const groups = response.data || []
        setRawTreeData(groups)
        
        // 转换为 Tree 组件需要的格式
        const convertToTreeData = (groups: DeviceGroup[]): DataNode[] => {
          return groups.map(group => ({
            key: group.id,
            title: group.name,  // 只传递简单标题，由 titleRender 负责渲染
            children: group.children && group.children.length > 0 ? convertToTreeData(group.children) : undefined,
            data: group // 保存原始数据供 titleRender 使用
          }))
        }

        const treeNodes = convertToTreeData(groups)
        setTreeData(treeNodes)
        
        // 默认展开第一层
        setExpandedKeys(groups.map(g => g.id))
      }
    } catch (error) {
      console.error('加载设备分组失败:', error)
      showErrorMessage(message, error, '加载设备分组失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadGroups()
  }, [])

  // 打开地图选择器
  const handleOpenMap = () => {
    const lon = form.getFieldValue('lon')
    const lat = form.getFieldValue('lat')
    
    if (lon && lat) {
      setMapCenter([Number(lon), Number(lat)])
    }
    
    setMapVisible(true)
  }

  // 地图选择确认
  const handleMapSelect = (position: [number, number], address: string) => {
    form.setFieldsValue({
      address: address,
      lon: position[0],
      lat: position[1]
    })
    setMapVisible(false)
  }

  // 关闭地图
  const handleCloseMap = () => {
    setMapVisible(false)
  }

  // 打开新增/编辑弹窗
  const handleOpenModal = (group?: DeviceGroup, parent?: DeviceGroup) => {
    setEditingGroup(group || null)
    setParentGroup(parent || null)
    
    if (group) {
      // 编辑时填充表单
      form.setFieldsValue({
        name: group.name,
        pid: group.pid || 0,  // 后端使用 pid 字段
        address: group.address,
        lon: (group as any).lon,
        lat: (group as any).lat,
        remark: group.remark
      })
    } else {
      // 新增时重置表单
      form.resetFields()
      if (parent) {
        form.setFieldValue('pid', parent.id)
      } else {
        form.setFieldValue('pid', 0) // 0 表示顶级分组
      }
    }
    
    setModalVisible(true)
  }

  // 保存分组
  const handleSave = async () => {
    try {
      const values = await form.validateFields()
      
      const data = {
        ...values,
        id: editingGroup?.id
      }
      
      // 调用后端API（统一使用 saveOrUpdate 接口）
      const response = await deviceGroupApi.saveOrUpdate(data)
      
      if (response.success) {
        message.success(editingGroup ? '分组更新成功' : '分组创建成功')
        setModalVisible(false)
        form.resetFields()
        loadGroups() // 重新加载数据
      } else {
        showErrorMessage(message, null, response.message || '操作失败')
      }
    } catch (error: any) {
      if (error.errorFields) {
        // 表单验证失败
        return
      }
      console.error('保存分组失败:', error)
      showErrorMessage(message, error, '保存失败')
    }
  }

  // 删除分组
  const handleDelete = async (group: DeviceGroup) => {
    try {
      const response = await deviceGroupApi.delete([group.id])
      if (response.success) {
        message.success(`分组 "${group.name}" 已删除`)
        loadGroups()
      } else {
        showErrorMessage(message, null, response.message || '删除失败')
      }
    } catch (error) {
      console.error('删除分组失败:', error)
      showErrorMessage(message, error, '删除失败')
    }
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
            {group.children && group.children.length > 0 ? <FolderOutlined /> : <FolderOpenOutlined />}
            <span className="node-name">{group.name}</span>
            {/* {group.address && (
              <Tag color="blue" style={{ fontSize: '12px' }}>{group.address}</Tag>
            )} */}
            {group.deviceCount !== undefined && (
              <Tag color="green" style={{ fontSize: '12px' }}>
                {group.deviceCount} 设备
              </Tag>
            )}
          </Space>
        </div>
        <div className="tree-node-actions" onClick={e => e.stopPropagation()}>
          <Space size="small">
            <PermissionButton
              permission="device-groups:add"
              type="link"
              size="small"
              icon={<AppstoreAddOutlined />}
              onClick={() => handleOpenModal(undefined, group)}
              title="添加子分组"
            />
            <PermissionButton
              permission="device-groups:edit"
              type="link"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleOpenModal(group)}
              title="编辑"
            />
            <PermissionWrapper permissions="device-groups:delete">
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
            </PermissionWrapper>
          </Space>
        </div>
      </div>
    )
  }

  // 页面头部操作按钮
  const headerActions = (
    <Space>
      <PermissionButton
        permission="device-groups:add"
        type="primary"
        icon={<PlusOutlined />}
        onClick={() => handleOpenModal()}
      >
        新增分组
      </PermissionButton>
      <Button
        onClick={() => {
          // 递归展开所有节点
          const getAllKeys = (nodes: DataNode[]): Key[] => {
            const keys: Key[] = []
            nodes.forEach(node => {
              keys.push(node.key)
              if (node.children) {
                keys.push(...getAllKeys(node.children))
              }
            })
            return keys
          }
          setExpandedKeys(getAllKeys(treeData))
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
      <Button
        icon={<ReloadOutlined />}
        onClick={loadGroups}
      >
        刷新
      </Button>
    </Space>
  )

  // 选中分组的详情面板
  const selectedGroup = selectedKeys.length > 0 
    ? findNodeData(selectedKeys[0], treeData)
    : null

  const handleOpenAssignUser = () => {
    if (!selectedGroup) return
    setAssignUserVisible(true)
  }

  const handleAssignUserSubmit = async (userId: string | number, userAccount: string) => {
    if (!selectedGroup) return

    try {
      const payload = {
        ...selectedGroup,
        createBy: userId,
        userName: userAccount,
      }

      const response = await deviceGroupApi.saveOrUpdate(payload)
      if (response.success) {
        message.success('分配用户成功')
        setAssignUserVisible(false)
        loadGroups()
      } else {
        showErrorMessage(message, null, response.message || '分配用户失败')
      }
    } catch (error) {
      console.error('分配用户失败:', error)
      showErrorMessage(message, error, '分配用户失败')
    }
  }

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
                  <span className="detail-label">分组ID：</span>
                  <span className="detail-value">{selectedGroup.id}</span>
                </div>
                {selectedGroup.address && (
                  <div className="detail-item">
                    <span className="detail-label">分组地址：</span>
                    <span className="detail-value">{selectedGroup.address}</span>
                  </div>
                )}
                {selectedGroup.remark && (
                  <div className="detail-item">
                    <span className="detail-label">备注信息：</span>
                    <span className="detail-value">{selectedGroup.remark}</span>
                  </div>
                )}
                {selectedGroup.userName && (
                  <div className="detail-item">
                    <span className="detail-label">所属用户：</span>
                    <span className="detail-value">{selectedGroup.userName}</span>
                  </div>
                )}
                {selectedGroup.createTime && (
                  <div className="detail-item">
                    <span className="detail-label">创建时间：</span>
                    <span className="detail-value">{selectedGroup.createTime}</span>
                  </div>
                )}
                
                <div className="detail-actions">
                  <Space>
                    <PermissionButton
                      permission="device-groups:edit"
                      type="primary"
                      icon={<EditOutlined />}
                      onClick={() => handleOpenModal(selectedGroup)}
                    >
                      编辑分组
                    </PermissionButton>
                    <PermissionWrapper permissions="device-groups:delete">
                      <Popconfirm
                        title="确定删除此分组吗？"
                        description="删除后将无法恢复"
                        onConfirm={() => handleDelete(selectedGroup)}
                        okText="确定"
                        cancelText="取消"
                      >
                        <Button danger icon={<DeleteOutlined />}>
                          删除分组
                        </Button>
                      </Popconfirm>
                    </PermissionWrapper>
                    <PermissionButton
                      permission="device-groups:assign"
                      type="default"
                      icon={<UserOutlined />}
                      onClick={handleOpenAssignUser}
                    >
                      分配用户
                    </PermissionButton>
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
        width={600}
        destroyOnHidden
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="pid"
            label="父级分组"
            rules={[{ required: true, message: '请选择父级分组' }]}
          >
            <TreeSelect
              placeholder="请选择父级分组（选择0表示顶级分组）"
              treeDefaultExpandAll
              allowClear
              showSearch
              treeNodeFilterProp="title"
              fieldNames={{
                label: 'name',
                value: 'id',
                children: 'children'
              }}
              treeData={[
                { id: 0, name: '顶级分组', children: rawTreeData }
              ]}
            />
          </Form.Item>
          
          <Form.Item
            name="name"
            label="分组名称"
            rules={[
              { required: true, message: '请输入分组名称' },
              { max: 32, message: '分组名称最多32个字符' }
            ]}
          >
            <Input placeholder="请输入分组名称" maxLength={32} />
          </Form.Item>
          
          <Form.Item
            name="address"
            label="分组地址"
          >
            <Input 
              placeholder="请输入或选择分组地址" 
              suffix={
                <Button 
                  type="link" 
                  icon={<EnvironmentOutlined />} 
                  onClick={handleOpenMap}
                  style={{ padding: 0 }}
                >
                  选择
                </Button>
              }
            />
          </Form.Item>

          {/* 隐藏的经纬度字段 */}
          <Form.Item name="lon" hidden>
            <Input />
          </Form.Item>
          <Form.Item name="lat" hidden>
            <Input />
          </Form.Item>
          
          <Form.Item
            name="remark"
            label="备注"
          >
            <Input.TextArea 
              placeholder="请输入备注信息" 
              rows={4}
              maxLength={200}
              showCount
            />
          </Form.Item>
        </Form>
      </Modal>

      {/* 地图选择器 */}
      <MapSelector
        visible={mapVisible}
        onClose={handleCloseMap}
        onSelect={handleMapSelect}
        center={mapCenter}
      />

      {/* 分配用户弹窗 */}
      <AssignUserModal
        visible={assignUserVisible}
        entity={selectedGroup ? { id: selectedGroup.id, name: selectedGroup.name } : null}
        entityType="设备分组"
        entityFields={[
          { label: '分组ID', value: selectedGroup?.id ?? '-' },
          { label: '所属租户', value: selectedGroup?.tenantName ?? '-' },
        ]}
        currentUser={selectedGroup?.userName}
        onOk={handleAssignUserSubmit}
        onCancel={() => setAssignUserVisible(false)}
      />
    </AdminPageWrapper>
  )
}

export default DeviceGroupListPage
