/**
 * 物模型配置抽屉
 * 包含属性、功能、事件三个Tab
 */

import React, { useState, useEffect } from 'react'
import { Drawer, Descriptions, Tabs, App } from 'antd'
import { modelAttrApi, modelApiConfig, productApi } from '@shared'
import { showErrorMessage } from '@/shared'
import { AttributeTab } from './AttributeTab'
import { FunctionTab } from './FunctionTab'
import { EventTab } from './EventTab'
import { ProtocolDirectiveTab } from './ProtocolDirectiveTab'
import { DirectiveSetTab } from './DirectiveSetTab'
import { AttributeModal } from './AttributeModal'
import { FunctionModal } from './FunctionModal'
import { EventModal } from './EventModal'
import type { Product, ModelAttribute, ModelApi } from '../../types'

interface ModelConfigDrawerProps {
  visible: boolean
  product: Product | null
  onClose: () => void
}

export const ModelConfigDrawer: React.FC<ModelConfigDrawerProps> = ({
  visible,
  product,
  onClose
}) => {
  const { message } = App.useApp()
  const [activeTab, setActiveTab] = useState('attr')
  
  // 协议指令相关状态
  const [protocolFuncList, setProtocolFuncList] = useState<ModelApi[]>([])
  const [protocolEventList, setProtocolEventList] = useState<ModelApi[]>([])
  
  // 属性相关状态
  const [attrList, setAttrList] = useState<ModelAttribute[]>([])
  const [attrModalVisible, setAttrModalVisible] = useState(false)
  const [attrEditData, setAttrEditData] = useState<ModelAttribute | null>(null)
  const [resolverList, setResolverList] = useState<string[]>([])
  
  // 功能相关状态
  const [funcList, setFuncList] = useState<ModelApi[]>([])
  const [funcModalVisible, setFuncModalVisible] = useState(false)
  const [funcEditData, setFuncEditData] = useState<ModelApi | null>(null)

  // 事件相关状态
  const [eventList, setEventList] = useState<ModelApi[]>([])
  const [eventModalVisible, setEventModalVisible] = useState(false)
  const [eventEditData, setEventEditData] = useState<ModelApi | null>(null)

  // 打开抽屉时加载数据
  useEffect(() => {
    if (visible && product) {
      loadAttrList(product.id)
      loadResolvers()
    }
  }, [visible, product])

  // 在切换产品或关闭抽屉时重置跨产品共享的状态
  useEffect(() => {
    if (!visible || !product?.id) {
      setFuncList([])
      setEventList([])
      setActiveTab('attr')
      return
    }

    setFuncList([])
    setEventList([])
    setActiveTab('attr')
  }, [product?.id, visible])

  // 依据当前Tab和产品实时加载功能/事件列表
  useEffect(() => {
    if (!visible || !product?.id) return

    if (activeTab === 'func') {
      loadFuncList(product.id)
    } else if (activeTab === 'event') {
      loadEventList(product.id)
    }
  }, [activeTab, product?.id, visible])

  // ==================== 属性模型 ====================
  
  const loadAttrList = async (productId: string | number) => {
    try {
      const response = await modelAttrApi.list({ productId })
      const data = (response as any).data || response
      setAttrList(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('加载属性列表失败:', error)
      setAttrList([])
    }
  }
  
  const loadResolvers = async () => {
    try {
      const response = await productApi.getResolvers()
      let data = (response as any).data || response
      if (Array.isArray(data) && data.length > 0 && typeof data[0] === 'object') {
        data = data.map((item: any) => item.value || item.label || item)
      }
      setResolverList(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('加载解析器列表失败:', error)
    }
  }

  const handleAddAttr = () => {
    setAttrEditData({ productId: product?.id } as ModelAttribute)
    setAttrModalVisible(true)
  }

  const handleEditAttr = (record: ModelAttribute) => {
    setAttrEditData(record)
    setAttrModalVisible(true)
  }

  const handleDeleteAttr = async (id: string | number) => {
    try {
      await modelAttrApi.delete([id])
      message.success('删除成功')
      if (product) {
        await loadAttrList(product.id)
      }
    } catch (error) {
      showErrorMessage(message, error, '删除失败')
    }
  }

  const handleToggleCtrlStatus = async (record: ModelAttribute) => {
    try {
      await modelAttrApi.setCtrlStatus(record.id, !record.ctrlStatus)
      message.success('操作成功')
      if (product) {
        await loadAttrList(product.id)
      }
    } catch (error) {
      showErrorMessage(message, error, '操作失败')
    }
  }

  const handleSaveAttr = async (values: any, keepOpen = false) => {
    try {
      const data = attrEditData?.id 
        ? { ...attrEditData, ...values }
        : { ...values, productId: product?.id, origin: 'Model' }
      
      const response = await (attrEditData?.id ? modelAttrApi.update(data) : modelAttrApi.create(data))
      message.success('保存成功')
      
      // 如果是新增且保持打开，设置编辑数据
      if (!attrEditData?.id && keepOpen) {
        // 从响应中提取数据，如果没有则使用提交的数据
        const resultData = (response as any).data || data
        setAttrEditData({ ...data, id: resultData.id || resultData } as ModelAttribute)
      }
      
      if (!keepOpen) {
        setAttrModalVisible(false)
        setAttrEditData(null)
      }
      
      if (product) {
        await loadAttrList(product.id)
      }
    } catch (error) {
      showErrorMessage(message, error, '保存失败')
    }
  }

  // ==================== 功能模型 ====================

  const loadFuncList = async (productId: string | number) => {
    try {
      const response = await modelApiConfig.list({ productId, type: 'func', protocol: false })
      setFuncList(response.data?.records || [])
    } catch (error) {
      console.error('加载功能列表失败:', error)
      setFuncList([])
    }
  }

  const handleAddFunc = () => {
    setFuncEditData({ productId: product?.id, type: 'func' } as ModelApi)
    setFuncModalVisible(true)
  }

  const handleEditFunc = async (record: ModelApi) => {
    setFuncModalVisible(true)

    if (!record.id) {
      setFuncEditData(record)
      return
    }

    try {
      const response = await modelApiConfig.detail(record.id)
      const data = (response as any).data || response
      setFuncEditData({ ...record, ...data })
    } catch (error) {
      showErrorMessage(message, error, '加载功能详情失败')
      setFuncEditData(record)
    }
  }

  const handleDeleteFunc = async (id: string | number) => {
    try {
      await modelApiConfig.delete([id])
      message.success('删除成功')
      if (product) {
        await loadFuncList(product.id)
      }
    } catch (error) {
      showErrorMessage(message, error, '删除失败')
    }
  }

  const handleSetFuncAsStatus = async (record: ModelApi) => {
    try {
      await modelApiConfig.setAsStatus(record.productId!, record.code)
      message.success('设置成功')
      if (product) {
        await loadFuncList(product.id)
      }
    } catch (error) {
      showErrorMessage(message, error, '设置失败')
    }
  }

  const handleSaveFunc = async (values: any) => {
    try {
      const data = funcEditData?.id
        ? { ...funcEditData, ...values }
        : { ...values, productId: product?.id, type: 'func' }
      
      await (funcEditData?.id ? modelApiConfig.update(data) : modelApiConfig.create(data))
      message.success('保存成功')
      setFuncModalVisible(false)
      setFuncEditData(null)
      
      if (product) {
        await loadFuncList(product.id)
      }
    } catch (error) {
      showErrorMessage(message, error, '保存失败')
    }
  }

  // ==================== 事件模型 ====================

  const loadEventList = async (productId: string | number) => {
    try {
      const response = await modelApiConfig.list({ productId, type: 'event', protocol: false })
      setEventList(response.data?.records || [])
    } catch (error) {
      console.error('加载事件列表失败:', error)
      setEventList([])
    }
  }

  const handleAddEvent = () => {
    setEventEditData({ productId: product?.id, type: 'event' } as ModelApi)
    setEventModalVisible(true)
  }

  const handleEditEvent = async (record: ModelApi) => {
    setEventModalVisible(true)

    if (!record.id) {
      setEventEditData(record)
      return
    }

    try {
      const response = await modelApiConfig.detail(record.id)
      const data = (response as any).data || response
      setEventEditData({ ...record, ...data })
    } catch (error) {
      showErrorMessage(message, error, '加载事件详情失败')
      setEventEditData(record)
    }
  }

  const handleDeleteEvent = async (id: string | number) => {
    try {
      await modelApiConfig.delete([id])
      message.success('删除成功')
      if (product) {
        await loadEventList(product.id)
      }
    } catch (error) {
      showErrorMessage(message, error, '删除失败')
    }
  }

  // 设置为在线状态（仅针对Child设备类型）
  const handleSetAsOnlineStatus = async (record: ModelApi) => {
    if (!product) return
    
    try {
      await modelApiConfig.setAsStatus(product.id, record.code!)
      message.success('设置成功')
      await loadEventList(product.id)
    } catch (error) {
      showErrorMessage(message, error, '设置失败')
    }
  }

  const handleSaveEvent = async (values: any) => {
    try {
      const data = eventEditData?.id
        ? { ...eventEditData, ...values }
        : { ...values, productId: product?.id, type: 'event' }
      
      await (eventEditData?.id ? modelApiConfig.update(data) : modelApiConfig.create(data))
      message.success('保存成功')
      setEventModalVisible(false)
      setEventEditData(null)
      
      if (product) {
        await loadEventList(product.id)
      }
    } catch (error) {
      showErrorMessage(message, error, '保存失败')
    }
  }

  // ==================== 协议指令 ====================
  
  const loadProtocolFuncList = async (productId: string | number): Promise<ModelApi[]> => {
    try {
      const response = await modelApiConfig.list({ productId, type: 'func', protocol: true })
      const list = response.data?.records || []
      setProtocolFuncList(list)
      return list
    } catch (error) {
      console.error('加载协议功能指令失败:', error)
      return []
    }
  }

  const loadProtocolEventList = async (productId: string | number): Promise<ModelApi[]> => {
    try {
      const response = await modelApiConfig.list({ productId, type: 'event', protocol: true })
      const list = response.data?.records || []
      setProtocolEventList(list)
      return list
    } catch (error) {
      console.error('加载协议事件指令失败:', error)
      return []
    }
  }

  // ==================== 指令集 ====================
  
  const loadAllFunc = async (productId: string | number) => {
    try {
      const [protocolResp, customResp] = await Promise.all([
        modelApiConfig.list({ productId, type: 'func', protocol: true }),
        modelApiConfig.list({ productId, type: 'func', protocol: false })
      ])
      const protocol = protocolResp.data?.records || []
      const custom = customResp.data?.records || []
      return { protocol, custom }
    } catch (error) {
      console.error('加载功能指令集失败:', error)
      return { protocol: [], custom: [] }
    }
  }

  const loadAllEvent = async (productId: string | number) => {
    try {
      const [protocolResp, customResp] = await Promise.all([
        modelApiConfig.list({ productId, type: 'event', protocol: true }),
        modelApiConfig.list({ productId, type: 'event', protocol: false })
      ])
      const protocol = protocolResp.data?.records || []
      const custom = customResp.data?.records || []
      return { protocol, custom }
    } catch (error) {
      console.error('加载事件指令集失败:', error)
      return { protocol: [], custom: [] }
    }
  }

  // ==================== Tab切换 ====================

  const handleTabChange = async (key: string) => {
    setActiveTab(key)
    if (!product) return
    
    if (key === 'func' || key === 'event') {
      // 数据加载由 useEffect 统一处理
      return
    }
  }

  if (!product) return null

  return (
    <>
      <Drawer
        title={`物模型配置 - ${product.code || ''}`}
        placement="bottom"
        height="100%"
        open={visible}
        onClose={onClose}
        zIndex={1001}
        push={false}
        extra={
          <span style={{ color: '#fc804a', fontSize: '13px' }}>
            所有修改将在重启产品后生效
          </span>
        }
      >
        <div>
          <Descriptions bordered size="small" column={3}>
            <Descriptions.Item label="产品名称" span={1}>{product.name}</Descriptions.Item>
            <Descriptions.Item label="产品代码" span={1}>{product.code}</Descriptions.Item>
            <Descriptions.Item label="产品类型" span={1}>{product.typeName || '-'}</Descriptions.Item>
            <Descriptions.Item label="设备类型" span={1}>{product.deviceTypeName || '-'}</Descriptions.Item>
            <Descriptions.Item label="操作方式" span={1}>{product.ctrlModeName || '-'}</Descriptions.Item>
            <Descriptions.Item label="绑定协议" span={1}>{product.protocolName || '-'}</Descriptions.Item>
            <Descriptions.Item label="接入网关" span={1}>{product.gatewayName || '-'}</Descriptions.Item>
            <Descriptions.Item label="传输协议" span={1}>{product.transportProtocolName || '-'}</Descriptions.Item>
            <Descriptions.Item label="备注" span={1}>{product.remark || '-'}</Descriptions.Item>
          </Descriptions>

          <Tabs 
            activeKey={activeTab} 
            onChange={handleTabChange} 
            style={{ marginTop: 16 }}
            items={[
              {
                key: 'attr',
                label: '属性模型',
                children: (
                  <AttributeTab
                    attrList={attrList}
                    onAdd={handleAddAttr}
                    onEdit={handleEditAttr}
                    onDelete={handleDeleteAttr}
                    onToggleCtrlStatus={handleToggleCtrlStatus}
                    onRefresh={() => product && loadAttrList(product.id)}
                  />
                )
              },
              {
                key: 'protocol',
                label: '协议指令',
                children: product?.protocolId ? (
                  <ProtocolDirectiveTab
                    protocolId={product.protocolId}
                  />
                ) : <div style={{ padding: 24, textAlign: 'center', color: '#999' }}>请先为产品绑定协议</div>
              },
              {
                key: 'func',
                label: '功能模型',
                children: (
                  <FunctionTab
                    funcList={funcList}
                    onAdd={handleAddFunc}
                    onEdit={handleEditFunc}
                    onDelete={handleDeleteFunc}
                    onSetAsStatus={handleSetFuncAsStatus}
                    onRefresh={() => product && loadFuncList(product.id)}
                  />
                )
              },
              {
                key: 'event',
                label: '事件模型',
                children: (
                  <EventTab
                    eventList={eventList}
                    deviceType={product?.deviceType}
                    onAdd={handleAddEvent}
                    onEdit={handleEditEvent}
                    onDelete={handleDeleteEvent}
                    onSetAsOnlineStatus={handleSetAsOnlineStatus}
                    onRefresh={() => product && loadEventList(product.id)}
                  />
                )
              },
              {
                key: 'directive',
                label: '指令集',
                children: product ? (
                  <DirectiveSetTab
                    productId={product.id}
                  />
                ) : null
              }
            ]}
          />
        </div>
      </Drawer>

      {/* 属性编辑Modal */}
      <AttributeModal
        visible={attrModalVisible}
        editData={attrEditData}
        resolverList={resolverList}
        onSave={handleSaveAttr}
        onCancel={() => {
          setAttrModalVisible(false)
          setAttrEditData(null)
        }}
      />

      {/* 功能编辑Modal */}
      <FunctionModal
        visible={funcModalVisible}
        editData={funcEditData}
        productId={product?.id || ''}
        protocolId={product?.protocolId}
        attrList={attrList.map(attr => ({
          name: attr.name,
          field: attr.field,
          remark: attr.remark,
          dataType: attr.dataType
        }))}
        onSave={handleSaveFunc}
        onCancel={() => {
          setFuncModalVisible(false)
          setFuncEditData(null)
        }}
      />

      {/* 事件编辑Modal */}
      <EventModal
        visible={eventModalVisible}
        editData={eventEditData}
        productId={product?.id || ''}
        protocolId={product?.protocolId}
        attrList={attrList.map(attr => ({
          name: attr.name,
          field: attr.field,
          remark: attr.remark,
          dataType: attr.dataType
        }))}
        onSave={handleSaveEvent}
        onCancel={() => {
          setEventModalVisible(false)
          setEventEditData(null)
        }}
      />
    </>
  )
}
