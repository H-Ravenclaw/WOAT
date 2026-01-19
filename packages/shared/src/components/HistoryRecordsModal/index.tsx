/**
 * 历史记录Modal组件
 * 展示设备采集数据的历史记录
 */

import React, { useMemo, useRef, useEffect } from 'react'
import { Modal, DatePicker, Table, Pagination, Button, Space, message } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import type { RecordEntry } from '../../services'
import './style.scss'

const MAX_RANGE_DAYS = 31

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
  deviceName?: string
}

const HistoryRecordsModal: React.FC<HistoryRecordsModalProps> = ({ 
  controller,
  deviceName = '设备'
}) => {
  const { state, actions } = controller
  const topScrollRef = useRef<HTMLDivElement>(null)
  const tableRef = useRef<HTMLDivElement>(null)

  const isRangeExceedLimit = (startValue: dayjs.Dayjs | null, endValue: dayjs.Dayjs | null) => {
    if (!startValue || !endValue) return false
    return endValue.diff(startValue, 'day', true) > MAX_RANGE_DAYS
  }

  const isRangeExceedLimitByString = (startStr: string, endStr: string) => {
    if (!startStr || !endStr) return false
    const startDayjs = dayjs(startStr)
    const endDayjs = dayjs(endStr)
    if (!startDayjs.isValid() || !endDayjs.isValid()) return false
    return isRangeExceedLimit(startDayjs, endDayjs)
  }

  const warnRangeLimit = () => {
    message.warning(`查询/导出的时间范围不能超过 ${MAX_RANGE_DAYS} 天`)
  }

  // 同步顶部滚动条
  useEffect(() => {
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

  // 动态列：对所有记录做字段并集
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
      ...cols.map((c) => ({ title: c.title, dataIndex: c.key as string, width: 120 }))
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
    <Modal
      className="history-records-modal"
      open={state.visible}
      onCancel={actions.close}
      footer={null}
      centered
      maskClosable={false}
      width="90%"
      style={{ maxWidth: 1400 }}
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 600 }}>{deviceName} - 历史记录</span>
          <Space size={12}>
            <DatePicker.RangePicker
              showTime
              value={[
                state.start ? dayjs(state.start) : null,
                state.end ? dayjs(state.end) : null,
              ] as any}
              onChange={(vals) => {
                const [s, e] = vals || []
                if (isRangeExceedLimit(s ?? null, e ?? null)) {
                  warnRangeLimit()
                }
                actions.setRange(
                  s ? s.format('YYYY-MM-DD HH:mm:ss') : '',
                  e ? e.format('YYYY-MM-DD HH:mm:ss') : ''
                )
              }}
              format="YYYY-MM-DD HH:mm:ss"
              allowClear={false}
            />
            <Button
              type="primary"
              onClick={() => {
                if (isRangeExceedLimitByString(state.start, state.end)) {
                  warnRangeLimit()
                  return
                }
                actions.query()
              }}
              loading={state.loading}
            >
              查询
            </Button>
            <Button
              onClick={() => {
                if (isRangeExceedLimitByString(state.start, state.end)) {
                  warnRangeLimit()
                  return
                }
                actions.export()
              }}
              disabled={state.loading}
            >
              导出
            </Button>
          </Space>
        </div>
      }
    >
      <div style={{ height: '70vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* 顶部横向滚动条 */}
        <div 
          ref={topScrollRef} 
          style={{ 
            overflowX: 'auto', 
            overflowY: 'hidden',
            height: 10,
            marginBottom: 8
          }}
        >
          <div className="top-scrollbar-content" style={{ height: 1 }} />
        </div>
        
        <div
          ref={tableRef}
          style={{ flex: 1, minHeight: 0, overflow: 'auto' }}
        >
          <Table
            size="small"
            columns={columns}
            dataSource={dataSource}
            loading={state.loading}
            pagination={false}
            scroll={{ x: 'max-content' }}
            bordered
          />
        </div>

        <div style={{ marginTop: 16, textAlign: 'right' }}>
          <Pagination
            size="small"
            current={state.pagination.current}
            pageSize={state.pageSize}
            total={state.pagination.total}
            showSizeChanger
            pageSizeOptions={['10', '20', '50', '100']}
            onChange={(page) => actions.changePage(page)}
            onShowSizeChange={(_, size) => actions.changePageSize(size)}
            showTotal={(total) => `共 ${total} 条记录`}
          />
        </div>
      </div>
    </Modal>
  )
}

export default HistoryRecordsModal

