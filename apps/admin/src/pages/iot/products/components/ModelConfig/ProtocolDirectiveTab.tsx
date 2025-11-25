/**
 * 协议指令Tab
 * 显示协议定义的功能和事件指令（合并在一个表格）
 */

import React, { useState, useEffect } from 'react'
import { Table, Button, Space, Tag, App } from 'antd'
import { ReloadOutlined } from '@ant-design/icons'
import { protocolApi } from '@shared'
import type { ModelApi } from '../../types'
import { showErrorMessage } from '@/shared'

interface ProtocolDirectiveTabProps {
  protocolId: string | number
}

export const ProtocolDirectiveTab: React.FC<ProtocolDirectiveTabProps> = ({
  protocolId
}) => {
  const { message } = App.useApp()
  const [dataList, setDataList] = useState<ModelApi[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (protocolId) {
      loadData()
    }
  }, [protocolId])

  const loadData = async () => {
    if (!protocolId) return
    
    setLoading(true)
    try {
      // 使用protocolApi.getApis加载协议指令（不指定type则返回所有）
      const response = await protocolApi.getApis({ id: protocolId })
      const data = (response as any).data || response
      setDataList(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('加载协议指令失败:', error)
      showErrorMessage(message, error, '加载协议指令失败')
      setDataList([])
    } finally {
      setLoading(false)
    }
  }

  const columns = [
    { 
      title: '指令名称', 
      dataIndex: 'name', 
      key: 'name', 
      width: 220 
    },
    { 
      title: '指令代码', 
      dataIndex: 'code', 
      key: 'code', 
      width: 220 
    },
    { 
      title: '接口类型',
      dataIndex: 'type',
      key: 'type',
      width: 100,
      render: (type: string) => {
        const typeMap: Record<string, { color: string; text: string }> = {
          func: { color: 'blue', text: '功能' },
          event: { color: 'green', text: '事件' }
        }
        const config = typeMap[type] || { color: 'default', text: type }
        return <Tag color={config.color}>{config.text}</Tag>
      }
    },
    { 
      title: '触发方式', 
      dataIndex: 'triggerMode', 
      key: 'triggerMode', 
      width: 120,
      render: (text: string) => text || '-'
    },
    { 
      title: '功能说明', 
      dataIndex: 'remark', 
      key: 'remark', 
      ellipsis: true,
      render: (text: string) => text || '-'
    }
  ]

  return (
    <>
      <div style={{ marginBottom: 16 }}>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={loadData}>
            刷新
          </Button>
          <span style={{ color: '#999', fontSize: '12px' }}>
            协议指令由绑定的协议定义，不可编辑
          </span>
        </Space>
      </div>
      <Table
        columns={columns}
        dataSource={dataList}
        size="small"
        rowKey={(record) => `${record.type}_${record.id || record.code}`}
        pagination={false}
        loading={loading}
      />
    </>
  )
}
