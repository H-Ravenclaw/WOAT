/**
 * 指令集Tab
 * 显示所有指令的汇总（协议指令 + 自定义指令）
 */

import React, { useState, useEffect } from 'react'
import { Table, Tag, Typography, Button, App } from 'antd'
import { ReloadOutlined } from '@ant-design/icons'
import { productApi } from '@shared'
import type { CommandItem } from '../../types'
import { showErrorMessage } from '@/shared'

interface DirectiveSetTabProps {
  productId: string | number
}

export const DirectiveSetTab: React.FC<DirectiveSetTabProps> = ({
  productId
}) => {
  const { message } = App.useApp()
  const [allCommands, setAllCommands] = useState<CommandItem[]>([])
  const [loading, setLoading] = useState(false)
  const [copyValue, setCopyValue] = useState<string | null>(null)

  useEffect(() => {
    loadData()
  }, [productId])

  const loadData = async () => {
    if (!productId) return
    
    setLoading(true)
    try {
      // 使用productApi.getCommands获取所有指令
      const response = await productApi.getCommands(productId)
      const data = (response as any).data || response
      setAllCommands(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('加载指令集失败:', error)
      showErrorMessage(message, error, '加载指令集失败')
      setAllCommands([])
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = (record: CommandItem) => {
    setCopyValue(`成功复制 ${record.commandValue}`)
    setTimeout(() => setCopyValue(null), 2000)
  }

  const columns = [
    { 
      title: '接口名称', 
      dataIndex: 'apiName', 
      key: 'apiName', 
      width: 160
    },
    { 
      title: '指令', 
      dataIndex: 'commandValue', 
      key: 'commandValue',
      render: (text: string, record: CommandItem) => (
        <Typography.Paragraph
          copyable={{
            text: record.commandValue,
            tooltips: false,
            onCopy: () => handleCopy(record)
          }}
          style={{ marginBottom: 0 }}
        >
          {text || '-'}
        </Typography.Paragraph>
      )
    },
    { 
      title: '指令说明', 
      dataIndex: 'remark', 
      key: 'remark', 
      width: 320
    },
    {
      title: '接口类型',
      dataIndex: 'apiTypeName',
      key: 'apiTypeName',
      width: 100
    }
  ]

  return (
    <>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Button icon={<ReloadOutlined />} onClick={loadData}>
          刷新
        </Button>
        {copyValue && (
          <Tag color="cyan">{copyValue}</Tag>
        )}
        <span style={{ marginRight: 24, color: '#a8a8a8', fontSize: '12px' }}>
          注: 点击指令进行复制
        </span>
      </div>
      <Table
        columns={columns}
        dataSource={allCommands}
        size="small"
        rowKey={(record) => `${record.type}_${record.apiCode || record.apiName}`}
        pagination={false}
        loading={loading}
        scroll={{ y: 360 }}
      />
    </>
  )
}
