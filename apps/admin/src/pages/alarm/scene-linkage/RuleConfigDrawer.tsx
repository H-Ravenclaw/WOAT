/**
 * 场景联动规则配置抽屉
 * 参考 demo 项目的复杂配置界面
 */

import React, { useState, useEffect } from 'react'
import { sceneLinkageApi } from '@shared'
import type { SceneLinkage, LinkageItem, ConditionGroup, Condition, Action } from '@shared'
import { 
  Drawer,
  Button,
  Space,
  Spin,
  Input,
  Select,
  Tag,
  Popconfirm,
  message,
  App,
  Modal,
  Tree,
  Empty,
  InputNumber
} from 'antd'
import { 
  PlusOutlined,
  DeleteOutlined,
  ReloadOutlined
} from '@ant-design/icons'
import './RuleConfig.scss'

interface RuleConfigDrawerProps {
  open: boolean
  linkageId: string | number | null
  onClose: () => void
}

export const RuleConfigDrawer: React.FC<RuleConfigDrawerProps> = ({
  open,
  linkageId,
  onClose
}) => {
  const { message: msg } = App.useApp()
  const [loading, setLoading] = useState(false)
  const [linkageData, setLinkageData] = useState<SceneLinkage | null>(null)
  const [deviceGroupOptions, setDeviceGroupOptions] = useState<any[]>([])
  
  // Modal 状态
  const [conditionModalOpen, setConditionModalOpen] = useState(false)
  const [actionModalOpen, setActionModalOpen] = useState(false)
  const [modalLoading, setModalLoading] = useState(false)
  
  // 当前选中的联动项、条件项、动作项
  const [selectedLinkageItem, setSelectedLinkageItem] = useState<LinkageItem | null>(null)
  const [selectedCondition, setSelectedCondition] = useState<Condition | null>(null)
  const [selectedAction, setSelectedAction] = useState<Action | null>(null)
  
  // 配置数据
  const [productList, setProductList] = useState<any[]>([])
  const [eventList, setEventList] = useState<any[]>([])
  const [deviceList, setDeviceList] = useState<any[]>([])
  const [actionDeviceList, setActionDeviceList] = useState<any[]>([])
  const [operatorList, setOperatorList] = useState<any[]>([])
  const [expandedKeys, setExpandedKeys] = useState<React.Key[]>([])

  // 加载联动详情
  const loadLinkageDetail = async () => {
    if (!linkageId) return
    
    setLoading(true)
    try {
      const response = await sceneLinkageApi.detail(linkageId)
      if (response.code === 200 && response.data) {
        const linkageData = response.data.data || response.data
        setLinkageData(linkageData)
      }
    } catch (error) {
      msg.error('加载规则配置失败')
    } finally {
      setLoading(false)
    }
  }

  // 加载设备组选项
  const loadDeviceGroups = async () => {
    if (!linkageId) return
    
    try {
      const response = await sceneLinkageApi.getDeviceGroupTree(linkageId)
      if (response.code === 200 && response.data) {
        setDeviceGroupOptions(Array.isArray(response.data) ? response.data : [])
      }
    } catch (error) {
      console.error('加载设备组失败:', error)
    }
  }

  useEffect(() => {
    if (open && linkageId) {
      loadLinkageDetail()
      loadDeviceGroups()
      loadProductList()
      loadOperators()
    }
  }, [open, linkageId])
  
  // 加载产品列表
  const loadProductList = async () => {
    if (!linkageId) return
    
    try {
      const response = await sceneLinkageApi.getProductsByLinkageId(linkageId)
      if (response.code === 200 && response.data) {
        setProductList(Array.isArray(response.data) ? response.data : [])
      }
    } catch (error) {
      console.error('加载产品列表失败:', error)
    }
  }
  
  // 加载操作符列表
  const loadOperators = async () => {
    try {
      const response = await sceneLinkageApi.getOperators()
      if (response.code === 200 && response.data) {
        setOperatorList(Array.isArray(response.data) ? response.data : [])
      }
    } catch (error) {
      console.error('加载操作符失败:', error)
    }
  }
  
  // 加载事件列表（触发条件）- 根据产品ID加载
  const loadEventsByProduct = async (productId: string | number) => {
    if (!productId) return
    
    setModalLoading(true)
    try {
      const response = await sceneLinkageApi.getEventsByProductId(productId)
      if (response.code === 200 && response.data) {
        setEventList(Array.isArray(response.data) ? response.data : [])
      }
    } catch (error) {
      console.error('加载事件列表失败:', error)
      msg.error('加载触发条件失败')
    } finally {
      setModalLoading(false)
    }
  }
  
  // 加载设备列表 - 根据产品ID和设备组加载
  const loadDevicesByProductAndGroups = async (productId: string | number, groupIds?: (string | number)[]) => {
    if (!productId) return
    
    setModalLoading(true)
    try {
      const deviceGroupIds = groupIds && groupIds.length > 0 ? groupIds.join(',') : ''
      const response = await sceneLinkageApi.getDevicesByProductAndGroups(productId, deviceGroupIds)
      if (response.code === 200 && response.data) {
        setDeviceList(Array.isArray(response.data) ? response.data : [])
      }
    } catch (error) {
      console.error('加载设备列表失败:', error)
      msg.error('加载设备列表失败')
    } finally {
      setModalLoading(false)
    }
  }
  
  // 加载动作设备列表
  const loadActionDevices = async (productId: string | number, groupIds?: (string | number)[]) => {
    if (!productId || !linkageId) return
    
    setModalLoading(true)
    try {
      const deviceGroupIds = groupIds && groupIds.length > 0 ? groupIds.join(',') : ''
      const response = await sceneLinkageApi.getActionDevices(productId, linkageId, deviceGroupIds)
      if (response.code === 200 && response.data) {
        setActionDeviceList(Array.isArray(response.data) ? response.data : [])
      }
    } catch (error) {
      console.error('加载动作设备列表失败:', error)
      msg.error('加载执行设备失败')
    } finally {
      setModalLoading(false)
    }
  }

  // 刷新数据
  const handleRefresh = () => {
    loadLinkageDetail()
  }

  // 切换联动状态
  const handleToggleStatus = async () => {
    if (!linkageData) return
    
    try {
      const newStatus = linkageData.status === 'enabled' ? 'disabled' : 'enabled'
      const response = await sceneLinkageApi.switch(linkageData.id, newStatus)
      
      if (response.code === 200) {
        msg.success(`${linkageData.status === 'enabled' ? '停用' : '启用'}成功`)
        setLinkageData({ ...linkageData, status: newStatus })
      } else {
        msg.error(response.message || '操作失败')
      }
    } catch (error) {
      msg.error('操作失败')
    }
  }

  // 新增联动项
  const handleAddItem = () => {
    if (!linkageData) return
    
    const newItem: LinkageItem = {
      linkageId: linkageData.id,
      name: '',
      remark: '',
      deviceGroupIds: [],
      conditions: [
        {
          items: [
            {
              uid: '-1',
              value: '',
              deviceName: '设备',
              productName: '请选择产品',
              operatorName: '操作符',
              linkedName: '操作事件',
            }
          ]
        }
      ],
      actions: [
        {
          uid: '-2',
          mergeValue: []
        }
      ]
    }

    setLinkageData({
      ...linkageData,
      items: [...(linkageData.items || []), newItem]
    })
  }

  // 删除联动项
  const handleDeleteItem = async (item: LinkageItem, index: number) => {
    if (!linkageData) return

    if (item.id) {
      try {
        const response = await sceneLinkageApi.deleteItem([item.id])
        if (response.code === 200) {
          msg.success('删除成功')
          const newItems = [...(linkageData.items || [])]
          newItems.splice(index, 1)
          setLinkageData({ ...linkageData, items: newItems })
        } else {
          msg.error(response.message || '删除失败')
        }
      } catch (error) {
        msg.error('删除失败')
      }
    } else {
      const newItems = [...(linkageData.items || [])]
      newItems.splice(index, 1)
      setLinkageData({ ...linkageData, items: newItems })
    }
  }

  // 重置联动项
  const handleResetItem = async (item: LinkageItem, index: number) => {
    if (!item.id) {
      // 新增项，直接重置为初始状态
      const newItems = [...(linkageData?.items || [])]
      newItems[index] = {
        linkageId: linkageData?.id,
        name: '',
        remark: '',
        deviceGroupIds: [],
        conditions: [
          {
            items: [
              {
                uid: '-1',
                value: '',
                deviceName: '设备',
                productName: '请选择产品',
                operatorName: '操作符',
                linkedName: '操作事件',
              }
            ]
          }
        ],
        actions: [
          {
            uid: '-2',
            mergeValue: []
          }
        ]
      }
      setLinkageData({ ...linkageData!, items: newItems })
      return
    }

    try {
      const response = await sceneLinkageApi.getItemDetail(item.id)
      if (response.code === 200 && response.data) {
        const newItems = [...(linkageData?.items || [])]
        const itemData = response.data.data || response.data
        newItems[index] = itemData
        setLinkageData({ ...linkageData!, items: newItems })
        msg.success('重置成功')
      }
    } catch (error) {
      msg.error('重置失败')
    }
  }

  // 添加条件组
  const handleAddConditionGroup = (item: LinkageItem, itemIndex: number) => {
    const newItems = [...(linkageData?.items || [])]
    if (!newItems[itemIndex].conditions) {
      newItems[itemIndex].conditions = []
    }
    newItems[itemIndex].conditions!.push({
      logical: 'and',
      items: [
        {
          uid: '-1',
          value: '',
          deviceName: '设备',
          productName: '请选择产品',
          operatorName: '操作符',
          linkedName: '操作事件',
        }
      ]
    })
    setLinkageData({ ...linkageData!, items: newItems })
  }
  
  // 删除条件组
  const handleDeleteConditionGroup = (itemIndex: number, groupIndex: number) => {
    const newItems = [...(linkageData?.items || [])]
    if (newItems[itemIndex].conditions && newItems[itemIndex].conditions!.length > 1) {
      newItems[itemIndex].conditions!.splice(groupIndex, 1)
      setLinkageData({ ...linkageData!, items: newItems })
    }
  }
  
  // 切换逻辑关系
  const handleToggleLogical = (itemIndex: number, groupIndex?: number, condIndex?: number) => {
    const newItems = [...(linkageData?.items || [])]
    if (groupIndex !== undefined && condIndex === undefined) {
      // 切换条件组逻辑
      const group = newItems[itemIndex].conditions![groupIndex]
      group.logical = group.logical === 'or' ? 'and' : 'or'
    } else if (groupIndex !== undefined && condIndex !== undefined) {
      // 切换条件项逻辑
      const condition = newItems[itemIndex].conditions![groupIndex].items[condIndex]
      condition.logical = condition.logical === 'or' ? 'and' : 'or'
    }
    setLinkageData({ ...linkageData!, items: newItems })
  }
  
  // 添加条件项
  const handleAddConditionItem = (itemIndex: number, groupIndex: number) => {
    const newItems = [...(linkageData?.items || [])]
    newItems[itemIndex].conditions![groupIndex].items.push({
      logical: 'or',
      uid: '-1',
      value: '',
      deviceName: '设备',
      productName: '请选择产品',
      operatorName: '操作符',
      linkedName: '操作事件',
    })
    setLinkageData({ ...linkageData!, items: newItems })
  }
  
  // 删除条件项
  const handleDeleteConditionItem = (itemIndex: number, groupIndex: number, condIndex: number) => {
    const newItems = [...(linkageData?.items || [])]
    const items = newItems[itemIndex].conditions![groupIndex].items
    if (items.length > 1) {
      items.splice(condIndex, 1)
      setLinkageData({ ...linkageData!, items: newItems })
    }
  }
  
  // 编辑条件项
  const handleEditCondition = (item: LinkageItem, condition: Condition) => {
    setSelectedLinkageItem(item)
    setSelectedCondition(condition)
    setConditionModalOpen(true)
  }
  
  // 添加动作项
  const handleAddAction = (itemIndex: number) => {
    const newItems = [...(linkageData?.items || [])]
    if (!newItems[itemIndex].actions) {
      newItems[itemIndex].actions = []
    }
    newItems[itemIndex].actions!.push({
      uid: '-2',
      mergeValue: []
    })
    setLinkageData({ ...linkageData!, items: newItems })
  }
  
  // 删除动作项
  const handleDeleteAction = (itemIndex: number, actionIndex: number) => {
    const newItems = [...(linkageData?.items || [])]
    if (newItems[itemIndex].actions) {
      newItems[itemIndex].actions!.splice(actionIndex, 1)
      setLinkageData({ ...linkageData!, items: newItems })
    }
  }
  
  // 编辑动作项
  const handleEditAction = (item: LinkageItem, action: Action) => {
    setSelectedLinkageItem(item)
    setSelectedAction(action)
    setActionModalOpen(true)
  }

  // 提交联动项
  const handleSubmitItem = async (item: LinkageItem) => {
    // 验证
    if (!item.conditions || item.conditions.length === 0) {
      msg.warning('未配置条件')
      return
    }

    for (const group of item.conditions) {
      if (!group.items || group.items.length === 0) {
        msg.warning('未配置条件项')
        return
      }
      for (const condition of group.items) {
        if (!condition.uid) {
          msg.warning('未选择设备')
          return
        }
        if (!condition.productId) {
          msg.warning('未选择产品')
          return
        }
        if (!condition.typeValue) {
          msg.warning('未选择触发事件')
          return
        }
        if (!condition.operator) {
          msg.warning('未选择操作符')
          return
        }
        if (!condition.value) {
          msg.warning('未选择操作值')
          return
        }
      }
    }

    if (!item.actions || item.actions.length === 0) {
      msg.warning('未配置动作项')
      return
    }

    for (const action of item.actions) {
      if (!action.uid) {
        msg.warning('未选择执行设备')
        return
      }
      if (!action.productId) {
        msg.warning('未选择执行产品')
        return
      }
      if (!action.typeValue) {
        msg.warning('未选择执行动作')
        return
      }
    }

    try {
      const response = await sceneLinkageApi.saveOrUpdateItem(item)
      if (response.code === 200 && response.data) {
        msg.success('提交成功')
        const id = response.data.data || response.data
        item.id = typeof id === 'string' || typeof id === 'number' ? id : undefined
        loadLinkageDetail() // 重新加载
      } else {
        msg.error(response.message || '提交失败')
      }
    } catch (error) {
      msg.error('提交失败')
    }
  }

  return (
    <Drawer
      title={
        <div>
          场景联动规则配置
          <Space size="small" style={{ float: 'right' }}>
            <Button 
              danger 
              size="small" 
              onClick={handleRefresh}
              icon={<ReloadOutlined />}
            >
              刷新
            </Button>
            <Button 
              size="small" 
              onClick={handleToggleStatus}
            >
              {linkageData?.status === 'enabled' ? '停用' : '启用'}
            </Button>
            <Button 
              type="primary" 
              size="small" 
              onClick={handleAddItem}
              icon={<PlusOutlined />}
            >
              新增
            </Button>
          </Space>
        </div>
      }
      width="100%"
      open={open}
      onClose={onClose}
      styles={{ body: { padding: '24px', background: '#f5f5f5' } }}
    >
      <Spin spinning={loading} tip="数据处理中...">
        {linkageData?.items && linkageData.items.length > 0 ? (
          linkageData.items.map((item, index) => (
            <div key={index} className="linkage-config-item">
              <div className="linkage-item" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {/* 联动项头部 */}
                <div className="linkage-item-header" style={{ display: 'flex', justifyContent: 'space-between', gap: '18px' }}>
                  <Space>
                    <span>名称</span>
                    <Input
                      maxLength={20}
                      placeholder="请输入联动项名称"
                      value={item.name}
                      onChange={(e) => {
                        const newItems = [...(linkageData.items || [])]
                        newItems[index].name = e.target.value
                        setLinkageData({ ...linkageData, items: newItems })
                      }}
                      style={{ width: 200 }}
                    />
                  </Space>
                  <Space>
                    <span>设备组</span>
                    <Select
                      mode="multiple"
                      placeholder="不选默认事件源所有组"
                      value={item.deviceGroupIds}
                      onChange={(values) => {
                        const newItems = [...(linkageData.items || [])]
                        newItems[index].deviceGroupIds = values
                        setLinkageData({ ...linkageData, items: newItems })
                      }}
                      style={{ minWidth: 300 }}
                      maxTagCount={2}
                      options={deviceGroupOptions.map((g: any) => ({
                        label: g.name || g.label,
                        value: g.id || g.value
                      }))}
                    />
                  </Space>
                  <Space style={{ flexGrow: 2 }}>
                    <span>备注</span>
                    <Input
                      placeholder="请输入联动项备注"
                      maxLength={42}
                      value={item.remark}
                      onChange={(e) => {
                        const newItems = [...(linkageData.items || [])]
                        newItems[index].remark = e.target.value
                        setLinkageData({ ...linkageData, items: newItems })
                      }}
                      style={{ flex: 1, minWidth: 200 }}
                    />
                  </Space>
                  <Space.Compact size="small" className="item-actions">
                    <Popconfirm
                      title="确定删除此项吗?"
                      onConfirm={() => handleDeleteItem(item, index)}
                      okText="确定"
                      cancelText="取消"
                    >
                      <Button type="primary" danger>
                        删除
                      </Button>
                    </Popconfirm>
                    <Button type="dashed" onClick={() => handleResetItem(item, index)}>
                      重置
                    </Button>
                    <Button type="primary" onClick={() => handleSubmitItem(item)}>
                      提交
                    </Button>
                  </Space.Compact>
                </div>

                {/* 条件和动作配置区域 */}
                <div style={{ display: 'flex', gap: '16px' }}>
                  {/* 条件配置 */}
                  <div className="linkage-condition">
                    <div className="section-title">
                      <Tag color="processing">如果</Tag>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', overflowX: 'auto' }}>
                      {item.conditions && item.conditions.map((group, groupIndex) => (
                        <div key={groupIndex} className="condition-group">
                          {group.items && group.items.length > 1 && groupIndex > 0 && (
                            <Popconfirm
                              title="确定删除此条件组吗?"
                              onConfirm={() => handleDeleteConditionGroup(index, groupIndex)}
                              okText="删除"
                              cancelText="取消"
                            >
                              <div className="close-btn">×</div>
                            </Popconfirm>
                          )}
                          <div style={{ textAlign: 'center', marginBottom: 8 }}>
                            {groupIndex > 0 && group.logical && (
                              <Button
                                shape="circle"
                                type="dashed"
                                size="small"
                                onClick={() => handleToggleLogical(index, groupIndex)}
                              >
                                {group.logical === 'or' ? '或' : '且'}
                              </Button>
                            )}
                          </div>
                          <Space className="item-container" wrap>
                            {group.items.map((condition, condIndex) => (
                              <div key={condIndex} className="group-item">
                                {condIndex > 0 && (
                                  <Popconfirm
                                    title="确定删除此条件项吗?"
                                    onConfirm={() => handleDeleteConditionItem(index, groupIndex, condIndex)}
                                    okText="删除"
                                    cancelText="取消"
                                  >
                                    <div className="group-item-remove">×</div>
                                  </Popconfirm>
                                )}
                                <Space size={1} className="condition-item" onClick={() => handleEditCondition(item, condition)}>
                                  {condIndex > 0 && condition.logical && (
                                    <Button
                                      type="dashed"
                                      shape="circle"
                                      size="small"
                                      onClick={(e) => {
                                        e.stopPropagation()
                                        handleToggleLogical(index, groupIndex, condIndex)
                                      }}
                                    >
                                      {condition.logical === 'or' ? '或' : '且'}
                                    </Button>
                                  )}
                                  <Tag color="cyan">
                                    {condition.productName || '请选择产品'} / {condition.deviceName || '选择设备'} / 
                                    {condition.linkedName || '选择触发条件'}{condition.typeName ? `[${condition.typeName}]` : ''}
                                  </Tag>
                                  <Tag color="blue">{condition.operatorName || '操作符'}</Tag>
                                  <Tag color="cyan">{condition.value || '操作值'}</Tag>
                                </Space>
                              </div>
                            ))}
                            <Button
                              type="dashed"
                              shape="circle"
                              className="item-add"
                              onClick={() => handleAddConditionItem(index, groupIndex)}
                            >
                              +
                            </Button>
                          </Space>
                        </div>
                      ))}
                      <div style={{ textAlign: 'center', marginTop: 16 }} className="group-add">
                        <Button
                          type="primary"
                          shape="circle"
                          size="small"
                          onClick={() => handleAddConditionGroup(item, index)}
                        >
                          +
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* 动作配置 */}
                  <div className="linkage-action">
                    <div className="section-title">
                      <Tag color="warning">执行</Tag>
                    </div>
                    <div style={{ overflowX: 'auto', height: '100%' }}>
                      <Space direction="vertical" align="center" style={{ width: '100%' }}>
                        {item.actions && item.actions.map((action, actionIndex) => (
                          <div key={actionIndex} className="action-item" style={{ margin: '6px 0' }}>
                            <Popconfirm
                              title="确定删除此动作项吗?"
                              onConfirm={() => handleDeleteAction(index, actionIndex)}
                              okText="删除"
                              cancelText="取消"
                            >
                              <div className="action-item-remove">×</div>
                            </Popconfirm>
                            <Tag
                              color="cyan"
                              onClick={() => handleEditAction(item, action)}
                              style={{ cursor: 'pointer' }}
                            >
                              {action.productName || '请选择产品'} / {action.deviceName || '选择设备'} / 
                              ({action.type === 'warn' ? '告警' : '动作'}) {action.linkedName || '选择动作'}
                              {action.typeName ? `[${action.typeName}]` : ''}
                            </Tag>
                          </div>
                        ))}
                      </Space>
                    </div>
                    <div className="group-add" style={{ marginTop: 16 }}>
                      <Button
                        type="primary"
                        shape="circle"
                        title="增加动作"
                        size="small"
                        onClick={() => handleAddAction(index)}
                      >
                        +
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div style={{ textAlign: 'center', padding: '50px', color: '#999' }}>
            <p>暂无联动配置项</p>
            <Button type="primary" onClick={handleAddItem} icon={<PlusOutlined />}>
              新增联动项
            </Button>
          </div>
        )}
      </Spin>
      
      {/* 条件项配置Modal */}
      <Modal
        title={
          <div>
            条件项配置
            <span style={{ float: 'right', marginRight: 40 }}>
              <Tag color="cyan">
                {selectedCondition?.productName} / {selectedCondition?.deviceName} / {selectedCondition?.linkedName}
                {selectedCondition?.typeName ? `[${selectedCondition.typeName}]` : ''}
              </Tag>
              <Tag color="blue">{selectedCondition?.operatorName}</Tag>
              <Tag color="cyan">{selectedCondition?.value}</Tag>
            </span>
          </div>
        }
        open={conditionModalOpen}
        onCancel={() => setConditionModalOpen(false)}
        footer={null}
        width="80%"
        centered
        styles={{ body: { overflowX: 'auto' } }}
      >
        <Spin spinning={modalLoading} tip="数据加载中...">
          <div style={{ display: 'flex', gap: '12px', alignItems: 'stretch', height: 520, minWidth: 1130 }}>
            {/* 产品列表 */}
            <div style={{ minWidth: 210 }} className="config-item">
              <div className="item-title">请选择产品</div>
              <div className="item-value product-list">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {productList.map((product) => (
                    <div
                      key={product.id}
                      className={`list-item ${product.id === selectedCondition?.productId ? 'active' : ''}`}
                      onClick={() => {
                        if (selectedCondition) {
                          selectedCondition.productId = product.id
                          selectedCondition.productName = product.name
                          setSelectedCondition({ ...selectedCondition })
                          // 加载该产品的事件列表和设备列表
                          loadEventsByProduct(product.id)
                          loadDevicesByProductAndGroups(product.id, selectedLinkageItem?.deviceGroupIds)
                        }
                      }}
                    >
                      {product.name}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            {/* 触发条件列表 */}
            <div style={{ minWidth: 260 }} className="config-item">
              <div className="item-title">请选择触发条件</div>
              <div className="item-value event-list" style={{ width: 200 }}>
                {(!eventList || eventList.length === 0) ? (
                  <Empty 
                    style={{ marginTop: '30%' }} 
                    description={selectedCondition?.productId ? '暂无触发条件' : '请先选择产品'}
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                  />
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {eventList.map((category: any, categoryIndex: number) => (
                      <div key={categoryIndex}>
                        {/* 分类标题 */}
                        <div style={{ 
                          padding: '4px 8px', 
                          fontSize: 12, 
                          color: '#999', 
                          fontWeight: 500,
                          background: '#f5f5f5',
                          borderRadius: '3px'
                        }}>
                          {category.label}
                        </div>
                        {/* 子项列表 */}
                        {category.children && category.children.map((item: any, itemIndex: number) => (
                          <div
                            key={`${categoryIndex}-${itemIndex}`}
                            className={`list-item ${item.config?.linkedId === selectedCondition?.linkedId ? 'active' : ''}`}
                            onClick={() => {
                              if (selectedCondition && item.config) {
                                selectedCondition.linkedId = item.config.linkedId
                                selectedCondition.linkedName = item.config.linkedName || item.label
                                selectedCondition.type = item.config.type
                                selectedCondition.typeName = category.label
                                selectedCondition.value = item.value
                                setSelectedCondition({ ...selectedCondition })
                              }
                            }}
                            style={{ paddingLeft: 16 }}
                          >
                            {item.label}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            
            {/* 触发设备列表 */}
            <div style={{ minWidth: 220 }} className="config-item">
              <div className="item-title">请选择触发设备</div>
              <div className="item-value device-list" style={{ width: 200 }}>
                {(!deviceList || deviceList.length === 0) ? (
                  <Empty 
                    style={{ marginTop: '30%' }} 
                    description={selectedCondition?.productId ? '暂无设备' : '请先选择产品'}
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                  />
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {deviceList.map((device: any) => (
                      <div
                        key={device.uid}
                        className={`list-item ${device.uid === selectedCondition?.uid ? 'active' : ''}`}
                        onClick={() => {
                          if (selectedCondition) {
                            selectedCondition.uid = device.uid
                            selectedCondition.deviceName = device.name || device.deviceSn
                            setSelectedCondition({ ...selectedCondition })
                          }
                        }}
                      >
                        {device.name || device.deviceSn}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            
            {/* 操作符列表 */}
            <div style={{ minWidth: 180 }} className="config-item">
              <div className="item-title">操作符</div>
              <div className="item-value operator-list">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', justifyContent: 'center' }}>
                  {operatorList.map((operator: any) => (
                    <div
                      key={operator.value}
                      className={`list-item ${operator.value === selectedCondition?.operator ? 'active' : ''}`}
                      onClick={() => {
                        if (selectedCondition) {
                          selectedCondition.operator = operator.value
                          selectedCondition.operatorName = operator.label
                          setSelectedCondition({ ...selectedCondition })
                        }
                      }}
                    >
                      {operator.label}{operator.extra}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            {/* 操作值输入 */}
            <div style={{ minWidth: 260 }} className="config-item">
              <div className="item-title">操作值</div>
              <div className="item-value value-input">
                <Input
                  value={selectedCondition?.value}
                  onChange={(e) => {
                    if (selectedCondition) {
                      selectedCondition.value = e.target.value
                      setSelectedCondition({ ...selectedCondition })
                    }
                  }}
                  style={{ width: '100%' }}
                  placeholder="请输入操作值"
                />
              </div>
            </div>
          </div>
        </Spin>
      </Modal>
      
      {/* 动作项配置Modal */}
      <Modal
        title={
          <div>
            场景动作项配置
            <span style={{ float: 'right', marginRight: 40 }}>
              <Tag color="cyan">
                {selectedAction?.productName} / {selectedAction?.deviceName} / {selectedAction?.linkedName}
                {selectedAction?.typeName ? `[${selectedAction.typeName}]` : ''}
              </Tag>
            </span>
          </div>
        }
        open={actionModalOpen}
        onCancel={() => setActionModalOpen(false)}
        footer={null}
        width={830}
        centered
        styles={{ body: { overflowX: 'auto' } }}
      >
        <Spin spinning={modalLoading} tip="数据加载中...">
          <div style={{ display: 'flex', gap: '8px', alignItems: 'stretch', height: 520, minWidth: 780 }}>
            {/* 产品列表 */}
            <div style={{ minWidth: 200 }} className="config-item">
              <div className="item-title">请选择产品</div>
              <div className="item-value product-list">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {productList.map((product) => (
                    <div
                      key={product.id}
                      className={`list-item ${product.id === selectedAction?.productId ? 'active' : ''}`}
                      onClick={() => {
                        if (selectedAction) {
                          selectedAction.productId = product.id
                          selectedAction.productName = product.name
                          setSelectedAction({ ...selectedAction })
                          // 加载该产品的动作设备列表和动作列表
                          loadActionDevices(product.id, selectedLinkageItem?.deviceGroupIds)
                          loadEventsByProduct(product.id)  // 动作列表也使用事件API
                        }
                      }}
                    >
                      {product.name}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            {/* 执行设备列表 */}
            <div style={{ minWidth: 200 }} className="config-item">
              <div className="item-title">请选择执行的设备</div>
              <div className="item-value device-list" style={{ width: 200 }}>
                {(!actionDeviceList || actionDeviceList.length === 0) ? (
                  <Empty 
                    style={{ marginTop: '30%' }} 
                    description={selectedAction?.productId ? '暂无设备' : '请先选择产品'}
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                  />
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {actionDeviceList.map((device: any) => (
                      <div
                        key={device.value}
                        className={`list-item ${device.value === selectedAction?.uid ? 'active' : ''}`}
                        onClick={() => {
                          if (selectedAction) {
                            selectedAction.uid = device.value
                            selectedAction.deviceName = device.label
                            setSelectedAction({ ...selectedAction })
                          }
                        }}
                      >
                        {device.label}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            
            {/* 执行动作列表 */}
            <div style={{ minWidth: 350 }} className="config-item">
              <div className="item-title">请选择执行动作</div>
              <div className="item-value event-list" style={{ width: 350 }}>
                {(!eventList || eventList.length === 0) ? (
                  <Empty 
                    style={{ marginTop: '30%' }} 
                    description={selectedAction?.productId ? '暂无执行动作' : '请先选择产品'}
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                  />
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {eventList.map((category: any, categoryIndex: number) => (
                      <div key={categoryIndex}>
                        {/* 分类标题 */}
                        <div style={{ 
                          padding: '4px 8px', 
                          fontSize: 12, 
                          color: '#999', 
                          fontWeight: 500,
                          background: '#f5f5f5',
                          borderRadius: '3px'
                        }}>
                          {category.label}
                        </div>
                        {/* 子项列表 */}
                        {category.children && category.children.map((item: any, itemIndex: number) => (
                          <div
                            key={`${categoryIndex}-${itemIndex}`}
                            className={`list-item ${item.config?.linkedId === selectedAction?.linkedId ? 'active' : ''}`}
                            onClick={() => {
                              if (selectedAction && item.config) {
                                selectedAction.linkedId = item.config.linkedId
                                selectedAction.linkedName = item.config.linkedName || item.label
                                selectedAction.type = item.config.type
                                selectedAction.typeName = category.label
                                selectedAction.value = item.value
                                setSelectedAction({ ...selectedAction })
                              }
                            }}
                            style={{ paddingLeft: 16 }}
                          >
                            {item.label}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </Spin>
      </Modal>
    </Drawer>
  )
}

