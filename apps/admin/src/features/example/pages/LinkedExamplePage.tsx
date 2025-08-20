import { useEffect, useMemo, useState } from 'react'
import { Button, Card, Form, Input, Modal, Space, Table, Tag } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { useLinkView } from '@shared/contexts/LinkViewContext'

// 伪数据服务（替代真实接口）
function fetchMockList(params: Record<string, any>): Promise<Array<any>> {
  const { keyword = '' } = params || {}
  const all = Array.from({ length: 20 }).map((_, i) => ({
    id: i + 1,
    name: `Device-${i + 1}`,
    status: i % 3 === 0 ? 'online' : 'offline',
    desc: `desc for #${i + 1}`,
  }))
  const filtered = keyword ? all.filter((it) => it.name.toLowerCase().includes(String(keyword).toLowerCase())) : all
  return new Promise((resolve) => setTimeout(() => resolve(filtered), 400))
}

export default function LinkedExamplePage() {
  const { setSearch, getSearch, on, setSelection, getSelection, reload, openModal, closeModal } = useLinkView()
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<any[]>([])
  const [modalOpen, setModalOpen] = useState(false)
  const [modalPayload, setModalPayload] = useState<any>(null)

  // 列定义
  const columns = useMemo<ColumnsType<any>>(
    () => [
      { title: 'ID', dataIndex: 'id', width: 80 },
      { title: '名称', dataIndex: 'name' },
      {
        title: '状态',
        dataIndex: 'status',
        width: 120,
        render: (v) => (v === 'online' ? <Tag color="green">online</Tag> : <Tag color="red">offline</Tag>),
      },
      { title: '描述', dataIndex: 'desc' },
    ],
    []
  )

  // 订阅 reload 事件，基于当前 search 拉取数据
  useEffect(() => {
    const off = on('reload', async () => {
      const params = getSearch()
      setLoading(true)
      try {
        const list = await fetchMockList(params)
        setData(list)
      } finally {
        setLoading(false)
      }
    })
    // 首次进入自动拉取
    reload('table')
    return off
  }, [on, getSearch, reload])

  // 订阅 modal 事件
  useEffect(() => {
    const offOpen = on('open-modal', (payload) => {
      setModalPayload(payload)
      setModalOpen(true)
    })
    const offClose = on('close-modal', () => setModalOpen(false))
    return () => {
      offOpen()
      offClose()
    }
  }, [on])

  // 提交查询
  const onFinish = (values: any) => {
    setSearch(values)
    reload('table')
  }

  // 清空查询
  const onReset = () => {
    form.resetFields()
    setSearch({ keyword: undefined })
    reload('table')
  }

  // 行选择
  const rowSelection = {
    onChange: (_keys: React.Key[], rows: any[]) => {
      setSelection({ keys: rows.map((r) => r.id), rows })
    },
  }

  // 打开弹窗，展示当前选择
  const openSelectedModal = () => {
    const sel = getSelection()
    openModal({ title: '当前选择', content: sel.rows.map((r) => r.name).join(', ') || '无' })
  }

  return (
    <Space direction="vertical" style={{ width: '100%' }} size="middle">
      <Card title="搜索栏（使用 LinkView 互通）">
        <Form layout="inline" form={form} onFinish={onFinish} initialValues={getSearch()}>
          <Form.Item name="keyword" label="关键字">
            <Input allowClear placeholder="输入名称关键字" style={{ width: 240 }} />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                查询
              </Button>
              <Button onClick={onReset}>重置</Button>
            </Space>
          </Form.Item>
          <Form.Item>
            <Space>
              <Button onClick={openSelectedModal}>查看当前选择</Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>

      <Card title="表格（订阅 reload 事件，根据 getSearch 拉取）">
        <Table
          rowKey="id"
          loading={loading}
          columns={columns}
          dataSource={data}
          pagination={{ pageSize: 8 }}
          rowSelection={{ type: 'checkbox', ...rowSelection }}
        />
      </Card>

      <Modal
        open={modalOpen}
        title={modalPayload?.title || '示例弹窗'}
        onCancel={() => {
          setModalOpen(false)
          closeModal()
        }}
        onOk={() => {
          setModalOpen(false)
          closeModal()
        }}
      >
        <div>{modalPayload?.content || '这里是示例内容'}</div>
      </Modal>
    </Space>
  )
}
