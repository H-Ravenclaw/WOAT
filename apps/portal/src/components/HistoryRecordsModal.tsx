import React, { useMemo } from 'react'
import { Modal, DatePicker, Table, Pagination, Button, Space, ConfigProvider, theme } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'

// 定义与 useHistoryRecordsController 返回结构兼容的 Controller 类型（结构化约束，避免强耦合）
import { RecordEntry, createModalTitle } from '@woat/shared'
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
  const topScrollRef = React.useRef<HTMLDivElement>(null)
  const tableRef = React.useRef<HTMLDivElement>(null)

  // 同步顶部滚动条
  React.useEffect(() => {
    const topScroll = topScrollRef.current
    const tableContainer = tableRef.current
    const tableBody = tableContainer?.querySelector('.ant-table-body') as HTMLElement
    
    if (!topScroll || !tableBody) return

    // 更新顶部滚动条宽度
    const updateWidth = () => {
      const scrollContent = topScroll.querySelector('.top-scrollbar-content') as HTMLElement
      if (scrollContent) {
        scrollContent.style.width = `${tableBody.scrollWidth}px`
      }
    }

    // 表格滚动时更新顶部滚动条
    const handleTableScroll = () => {
      topScroll.scrollLeft = tableBody.scrollLeft
    }

    // 顶部滚动条滚动时更新表格
    const handleTopScroll = () => {
      tableBody.scrollLeft = topScroll.scrollLeft
    }

    updateWidth()
    tableBody.addEventListener('scroll', handleTableScroll)
    topScroll.addEventListener('scroll', handleTopScroll)

    return () => {
      tableBody.removeEventListener('scroll', handleTableScroll)
      topScroll.removeEventListener('scroll', handleTopScroll)
    }
  }, [state.records])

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
      ...cols.map((c) => ({ title: c.title, dataIndex: c.key as string, width: 100 }))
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
      theme={{
        algorithm: theme.defaultAlgorithm, // 明确使用 light 主题，覆盖全局暗色
      }}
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
            background: 'rgba(255, 255, 255, 0.5)',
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {createModalTitle('历史记录查询', 'barchart')}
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
          />
          <Button type="primary" onClick={actions.query} loading={state.loading}>
            查询
          </Button>
          <Button onClick={actions.export} disabled={state.loading}>
            导出
          </Button>
        </Space>
        </div>
      }
    >
      <div style={{ height: 'calc(90vh - 120px)', display: 'flex', flexDirection: 'column' }}>
        {/* 顶部横向滚动条 */}
        <div ref={topScrollRef} className="top-scrollbar-wrapper">
          <div className="top-scrollbar-content" />
        </div>
        
        <div ref={tableRef} style={{ flex: 1, minHeight: 0 }} className="transparent-table">
          <Table
            size="small"
            columns={columns}
            dataSource={dataSource}
            loading={state.loading}
            pagination={false}
            scroll={{ x: 'max-content', y: 'calc(90vh - 250px)' }}
            bordered
          />
        </div>

        <div className="pagination-wrapper">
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
