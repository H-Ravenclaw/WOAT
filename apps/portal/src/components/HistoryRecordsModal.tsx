import React, { useMemo } from 'react'
import { Modal, DatePicker, Table, Pagination, Button, Space, Tooltip } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import styles from './HistoryRecordsModal.module.scss'

// 定义与 useHistoryRecordsController 返回结构兼容的 Controller 类型（结构化约束，避免强耦合）
export type HistoryController = {
  state: {
    visible: boolean
    start: string
    end: string
    pageSize: number
    loading: boolean
    records: Array<{ collectTime: string; record?: any[]; records?: any[] }>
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
      const items = (entry as any).record || (entry as any).records || []
      for (const it of items) {
        const key = String(it.address ?? it.fieldName ?? '')
        if (!key) continue
        if (!colMap.has(key)) {
          const title = `${it.fieldName ?? it.address ?? ''}${it.unit ? `(${it.unit})` : ''}`
          colMap.set(key, { key, title })
        }
      }
    }
    const cols = Array.from(colMap.values())

    // 更紧凑的表头单元格样式
    const headerStyle: React.CSSProperties = {
      padding: '6px 8px',
      lineHeight: 1.1,
      whiteSpace: 'nowrap',
      fontSize: 12,
    }

    const renderTitle = (text: string) => (
      <Tooltip title={text} placement="top">
        <span style={{ display: 'inline-block', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{text}</span>
      </Tooltip>
    )

    // 2) 生成 antd 列定义
    const tableCols: ColumnsType<any> = [
      { title: renderTitle('采集时间'), dataIndex: 'collectTime', fixed: 'left', width: 170, onHeaderCell: () => ({ style: headerStyle }) },
      ...cols.map((c) => ({ title: renderTitle(c.title), dataIndex: c.key as string, onHeaderCell: () => ({ style: headerStyle }) }))
    ]

    // 3) 行数据映射
    const rows = state.records.map((entry, idx) => {
      const row: Record<string, any> = {
        key: `${entry.collectTime}-${idx}`,
        collectTime: entry.collectTime,
      }
      const items: any[] = (entry as any).record || (entry as any).records || []
      const itemMap = new Map<string, any>(items.map(it => [String(it.address ?? it.fieldName ?? ''), it]))
      for (const c of cols) {
        row[c.key] = itemMap.get(c.key)?.value ?? '-'
      }
      return row
    })

    return { columns: tableCols, dataSource: rows }
  }, [state.records])

  return (
    <Modal
      open={state.visible}
      onCancel={actions.close}
      footer={null}
      centered
      maskClosable={false}
      keyboard={false}
      width="calc(100vw - 140px)"
      style={{
        height: '90vh',
        maxWidth: 'none',
        padding: 0,
      }}
      styles={{
        mask: {
          backdropFilter: 'blur(4px)',
        },
        body: {
          height: 'calc(90vh - 110px)', // 减去 header 高度
          padding: '16px 24px',
          overflow: 'hidden',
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
          />
          <Button type="primary" onClick={actions.query} loading={state.loading}>查询</Button>
          <Button onClick={actions.export} disabled={state.loading}>导出</Button>
        </Space>
      }
    >
      <div className={styles.historyModalContent}>
        <Table
          size="small"
          columns={columns}
          dataSource={dataSource}
          loading={state.loading}
          pagination={false}
          scroll={{ x: 'max-content', y: 'calc(90vh - 240px)' }}
          bordered
          style={{ flex: 1 }}
        />

        <div className={styles.paginationContainer}>
          <div className={styles.paginationInfo}>
            第 {state.pagination.current} / {state.pagination.pages} 页（共 {state.pagination.total} 条）
          </div>
          <Pagination
            size="small"
            current={state.pagination.current}
            pageSize={state.pageSize}
            total={state.pagination.total}
            showSizeChanger
            pageSizeOptions={[10, 20, 50].map(String)}
            defaultPageSize={20}
            onChange={(page) => actions.changePage(page)}
            onShowSizeChange={(_, size) => actions.changePageSize(size)}
            showTotal={(total) => `共 ${total} 条`}
          />
        </div>
      </div>
    </Modal>
  )
}

export default HistoryRecordsModal
