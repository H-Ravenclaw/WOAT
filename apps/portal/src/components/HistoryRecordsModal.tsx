import React, { useMemo } from 'react'
import { Modal, DatePicker, Table, Pagination, Button, Space, ConfigProvider, theme } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'

// 定义与 useHistoryRecordsController 返回结构兼容的 Controller 类型（结构化约束，避免强耦合）
import { RecordEntry } from '@woat/shared'
import './HistoryRecordsModal.css'

export type HistoryController = {
  state: {
    visible: boolean
    start: string
    end: string
    pageSize: number
    loading: boolean
    records: RecordEntry[]
    error: Error | null
    pagination: { current: number; size: number; total: number; pages: number }
  }
  actions: {
    open: () => void
    close: () => void
    setRange: (start: string, end: string) => void
    query: () => void
    export: () => void
    changePage: (next: number) => void
    changePageSize: (nextSize: number) => void
  }
}

interface HistoryRecordsModalProps {
  controller: HistoryController
}

const HistoryRecordsModal: React.FC<HistoryRecordsModalProps> = ({ controller }) => {
  const { state, actions } = controller

  // 动态列：对所有记录做字段并集，key 使用 address 或 fieldName，title 使用 fieldName(+unit)
  const { columns, dataSource } = useMemo(() => {
    type Col = { key: string; title: string }
    const colMap = new Map<string, Col>()

    // 1) 收集字段并集
    for (const entry of state.records) {
      const items = entry.record || entry.records || []
      for (const it of items) {
        const key = String(it.address ?? it.fieldName ?? it.field ?? '')
        if (!key) continue
        if (!colMap.has(key)) {
          const title = `${it.fieldName || it.fileName || it.address || it.field || ''}${it.unit ? `(${it.unit})` : ''}`
          colMap.set(key, { key, title })
        }
      }
    }
    const cols = Array.from(colMap.values())

    // 2) 生成 antd 列定义
    const tableCols: ColumnsType<any> = [
      { title: '采集时间', dataIndex: 'collectTime', fixed: 'left', width: 170 },
      ...cols.map((c) => ({ title: c.title, dataIndex: c.key as string }))
    ]

    // 3) 行数据映射
    const rows = state.records.map((entry, idx) => {
      const row: Record<string, any> = {
        key: `${entry.collectTime}-${idx}`,
        collectTime: entry.collectTime,
      }
      const items: any[] = entry.record || entry.records || []
      const itemMap = new Map<string, any>(items.map(it => [String(it.address ?? it.fieldName ?? it.field ?? ''), it]))
      for (const c of cols) {
        row[c.key] = itemMap.get(c.key)?.value ?? '-'
      }
      return row
    })

    return { columns: tableCols, dataSource: rows }
  }, [state.records])

  return (
    <ConfigProvider
      // theme={{
      //   algorithm: theme.defaultAlgorithm, // 明确使用 light 主题，覆盖全局暗色
      // }}
    >
      <Modal
        open={state.visible}
        onCancel={actions.close}
        footer={null}
        centered
        maskClosable={false}
        width="calc(100vw - 140px)"
        style={{ height: '90vh', maxWidth: 'none' }}
        styles={{
          content: {
            background: 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(10px)',
          },
          header: {
            background: 'transparent',
            borderBottom: '1px solid rgba(0, 0, 0, 0.1)',
          },
          body: {
            background: 'transparent',
          },
        }}
        title={
        <Space size={12}>
          <DatePicker.RangePicker
            showTime
            value={[
              state.start ? dayjs(state.start) : null,
              state.end ? dayjs(state.end) : null,
            ] as any}
            onChange={(vals) => {
              const [s, e] = vals || []
              actions.setRange(
                s ? s.format('YYYY-MM-DD HH:mm:ss') : '',
                e ? e.format('YYYY-MM-DD HH:mm:ss') : ''
              )
            }}
            format="YYYY-MM-DD HH:mm:ss"
            allowClear={false}
            getPopupContainer={(trigger) => trigger.parentElement || document.body}
          />
          <Button type="primary" onClick={actions.query} loading={state.loading}>
            查询
          </Button>
          <Button onClick={actions.export} disabled={state.loading}>
            导出
          </Button>
        </Space>
      }
    >
      <div style={{ height: 'calc(90vh - 120px)', display: 'flex', flexDirection: 'column' }}>
        <div style={{ flex: 1, overflow: 'auto', minHeight: 0 }} className="transparent-table">
          <Table
            size="small"
            columns={columns}
            dataSource={dataSource}
            loading={state.loading}
            pagination={false}
            scroll={{ x: 'max-content', y: 'calc(90vh - 200px)' }}
            bordered
          />
        </div>

        <div style={{ marginTop: 8, textAlign: 'right', flexShrink: 0 }}>
          <Pagination
            size="small"
            current={state.pagination.current}
            pageSize={state.pageSize}
            total={state.pagination.total}
            showSizeChanger
            pageSizeOptions={['10', '20', '50']}
            onChange={(page) => actions.changePage(page)}
            onShowSizeChange={(_, size) => actions.changePageSize(size)}
            showTotal={(total) => `共 ${total} 条`}
          />
        </div>
      </div>
    </Modal>
    </ConfigProvider>
  )
}

export default HistoryRecordsModal
