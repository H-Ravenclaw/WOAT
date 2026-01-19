import React, { useMemo, useState, useEffect } from 'react'
import { Modal, DatePicker, Table, Pagination, Button, Space, ConfigProvider, theme, Tabs, Checkbox, Empty, message, Spin } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import type { CheckboxChangeEvent } from 'antd/es/checkbox'
import dayjs, { Dayjs } from 'dayjs'

// 定义与 useHistoryRecordsController 返回结构兼容的 Controller 类型（结构化约束，避免强耦合）
import { RecordEntry, createModalTitle, BaseChart, ChartType, iotService } from '@shared'
import type { SeriesData } from '@shared'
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
  enableImageTab?: boolean
}

type HistoryImageRecord = {
  time: string
  urls: string[]
}

const HistoryRecordsModal: React.FC<HistoryRecordsModalProps> = ({ controller, enableImageTab }) => {
  const { state, actions } = controller
  const topScrollRef = React.useRef<HTMLDivElement>(null)
  const tableRef = React.useRef<HTMLDivElement>(null)
  const [activeTab, setActiveTab] = useState<'table' | 'chart' | 'images'>('table')
  const [selectedFields, setSelectedFields] = useState<string[]>([])
  const [messageApi, contextHolder] = message.useMessage()
  const [imageTabDate, setImageTabDate] = useState<Dayjs | null>(dayjs())
  const [imageTabLoading, setImageTabLoading] = useState(false)
  const [imageTabRecords, setImageTabRecords] = useState<HistoryImageRecord[]>([])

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
  const { columns, dataSource, fieldOptions } = useMemo(() => {
    type Col = { key: string; title: string; unit?: string }
    const colMap = new Map<string, Col>()

    // 1) 收集字段并集
    for (const entry of state.records) {
      const items = entry.record || entry.records || []
      for (const it of items) {
        const key = String(it.address ?? it.fieldName ?? it.field ?? '')
        if (!key) continue
        if (!colMap.has(key)) {
          const title = `${it.fieldName || it.fileName || it.address || it.field || ''}${it.unit ? `(${it.unit})` : ''}`
          colMap.set(key, { key, title, unit: it.unit })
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

    const fieldOptions = Array.from(colMap.values()).map((col) => ({
      value: col.key,
      label: col.title,
      unit: col.unit,
    }))

    return { columns: tableCols, dataSource: rows, fieldOptions }
  }, [state.records])

  useEffect(() => {
    if (!fieldOptions.length) {
      setSelectedFields([])
      return
    }
    setSelectedFields((prev) => {
      const filtered = prev.filter((field) => fieldOptions.some((opt) => opt.value === field)).slice(0, 3)
      if (filtered.length > 0) {
        return filtered
      }
      return fieldOptions.slice(0, 3).map((opt) => opt.value)
    })
  }, [fieldOptions])

  const chartSeries = useMemo<SeriesData[]>(() => {
    if (!selectedFields.length || !state.records.length) return []
    return selectedFields.map((fieldKey) => {
      const option = fieldOptions.find((opt) => opt.value === fieldKey)
      return {
        name: option?.label || fieldKey,
        data: state.records.map((entry) => {
          const items = entry.record || entry.records || []
          const matched = items.find(
            (it) => String(it.address ?? it.fieldName ?? it.field ?? '') === fieldKey
          )
          const raw = matched?.value ?? matched?.averValue ?? matched?.currentValue
          return {
            name: entry.collectTime,
            value: raw === undefined || raw === null || raw === '' ? Number.NaN : Number(raw)
          }
        })
      }
    })
  }, [selectedFields, state.records, fieldOptions])

  const toggleField = (checked: boolean, fieldValue: string) => {
    setSelectedFields((prev) => {
      if (checked) {
        if (prev.includes(fieldValue)) {
          return prev
        }
        const next = [...prev, fieldValue]
        if (next.length > 3) {
          messageApi.warning('最多仅可选择 3 个字段进行对比')
          return next.slice(0, 3)
        }
        return next
      }
      return prev.filter((value) => value !== fieldValue)
    })
  }

  const hasRecords = dataSource.length > 0

  const MAX_RANGE_DAYS = 31

  const validateRangeWithinMonth = () => {
    if (!state.start || !state.end) return true

    const start = dayjs(state.start)
    const end = dayjs(state.end)

    if (!start.isValid() || !end.isValid()) return true

    const diffDays = end.diff(start, 'day', true)
    if (diffDays > MAX_RANGE_DAYS) {
      messageApi.warning('历史数据查询时间范围不能超过 1 个月')
      return false
    }

    return true
  }

  const tabsItems = [
    {
      key: 'table',
      label: '表格数据',
      children: (
        <div className="history-tab-pane history-table-pane">
          {/* 顶部横向滚动条 */}
          {hasRecords && (
            <div ref={topScrollRef} className="top-scrollbar-wrapper">
              <div className="top-scrollbar-content" />
            </div>
          )}
          <div ref={tableRef} style={{ flex: 1, minHeight: 0 }} className="transparent-table">
            {hasRecords ? (
              <Table
                size="small"
                columns={columns}
                dataSource={dataSource}
                loading={state.loading}
                pagination={false}
                scroll={{ x: 'max-content', y: 'calc(90vh - 250px)' }}
                bordered
              />
            ) : (
              <div className="history-empty-wrapper">
                <Empty description="暂无历史记录数据" image={Empty.PRESENTED_IMAGE_SIMPLE} />
              </div>
            )}
          </div>
          {hasRecords && (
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
          )}
        </div>
      )
    },
    {
      key: 'chart',
      label: '曲线图',
      children: (
        <div className="history-tab-pane">
          <div className="history-chart-panel">
            <div className="history-chart-controls">
              <div className="history-chart-title">选择要查看的字段（最多 3 项）</div>
              {fieldOptions.length ? (
                <div className="history-chart-fields">
                  <div className="history-field-grid">
                    {fieldOptions.map((opt) => (
                      <label
                        key={opt.value}
                        className={`history-field-option ${selectedFields.includes(opt.value) ? 'is-active' : ''}`}
                      >
                        <Checkbox
                          value={opt.value}
                          checked={selectedFields.includes(opt.value)}
                          onChange={(event: CheckboxChangeEvent) => toggleField(event.target.checked, String(opt.value))}
                        >
                          {opt.label}
                        </Checkbox>
                      </label>
                    ))}
                  </div>
                </div>
              ) : (
                <Empty description="暂无可用字段" />
              )}
            </div>
            <div className="history-chart-body">
              {chartSeries.length ? (
                <BaseChart
                  type={ChartType.LINE}
                  data={chartSeries}
                  config={{
                    grid: { left: 40, right: 20, top: 60, bottom: 40 },
                    displayOptions: { smooth: true, showSymbol: false },
                    tooltip: { trigger: 'axis' },
                    legend: { show: true, top: 12 },
                    xAxis: {
                      type: 'category',
                      boundaryGap: false,
                    },
                    yAxis: { type: 'value', splitLine: { lineStyle: { color: 'rgba(255,255,255,0.08)' } } },
                  }}
                  height="100%"
                />
              ) : (
                <Empty description="请选择字段或暂无数据" />
              )}
            </div>
          </div>
        </div>
      )
    },
    ...(enableImageTab
      ? [
          {
            key: 'images',
            label: '历史图像',
            children: (
              <div className="history-tab-pane">
                <div className="history-chart-controls history-images-controls">
                  <div className="history-images-controls-left">
                    <span>选择日期：</span>
                    <DatePicker
                      allowClear={false}
                      value={imageTabDate}
                      onChange={(d) => setImageTabDate(d)}
                      disabledDate={(current) => {
                        if (!current) return false
                        const todayEnd = dayjs().endOf('day')
                        const monthAgoStart = dayjs().subtract(1, 'month').startOf('day')
                        return current.isAfter(todayEnd, 'day') || current.isBefore(monthAgoStart, 'day')
                      }}
                    />
                  </div>
                  <Button
                    type="primary"
                    onClick={async () => {
                      if (!imageTabDate) return
                      try {
                        setImageTabLoading(true)
                        const start = imageTabDate.startOf('day').format('YYYY-MM-DD HH:mm:ss')
                        const end = imageTabDate.endOf('day').format('YYYY-MM-DD HH:mm:ss')
                        const allSkyMyId = 'Hy0251213130535'
                        const response = await iotService.getAllSkyImagerHistoryData({
                          beginTime: start,
                          endTime: end,
                          current: 1,
                          size: 500,
                          order: 'asc',
                          sn: allSkyMyId,
                        } as any)
                        const raw = response.data
                        let rows: any[] = []
                        if (Array.isArray(raw)) {
                          rows = raw
                        } else if (raw && typeof raw === 'object') {
                          if (Array.isArray((raw as any).records)) rows = (raw as any).records
                          else if (Array.isArray((raw as any).data)) rows = (raw as any).data
                          else if (Array.isArray((raw as any).list)) rows = (raw as any).list
                          else if (Array.isArray((raw as any).rows)) rows = (raw as any).rows
                        }

                        const portalBase = import.meta.env.VITE_PORTAL_URL || ''

                        const records: HistoryImageRecord[] = rows
                          .map((item: any) => {
                            if (!item || typeof item !== 'object') return null

                            const time =
                              item.createTime ||
                              item.collectTime ||
                              item.time ||
                              (typeof item.timestamp === 'string' || typeof item.timestamp === 'number'
                                ? String(item.timestamp)
                                : '')

                            const imagePaths: string[] = []

                            // 针对字段名中包含 image 的所有字段收集路径（通常为 image1Url / image2Url）
                            Object.keys(item).forEach((key) => {
                              const lowerKey = key.toLowerCase()
                              const value = item[key]
                              if (lowerKey.includes('image') && typeof value === 'string' && value) {
                                imagePaths.push(value)
                              }
                            })

                            if (!imagePaths.length) return null

                            const urls = imagePaths
                              .map((path) => {
                                const normalized = path.startsWith('/') ? path : `/${path}`
                                if (!portalBase) return ''
                                return `${portalBase}/api${normalized}`
                              })
                              .filter((u): u is string => !!u)

                            if (!urls.length) return null

                            return { time, urls }
                          })
                          .filter((r): r is HistoryImageRecord => !!r)

                        // 按时间正序（从早到晚）排序
                        const sortedRecords = [...records].sort((a, b) => {
                          if (!a.time && !b.time) return 0
                          if (!a.time) return 1
                          if (!b.time) return -1
                          // createTime 形如 "YYYY-MM-DD HH:mm:ss"，字符串比较即可代表时间顺序
                          return a.time.localeCompare(b.time)
                        })

                        setImageTabRecords(sortedRecords)
                      } catch (e) {
                        setImageTabRecords([])
                        messageApi.error('加载历史图片失败')
                      } finally {
                        setImageTabLoading(false)
                      }
                    }}
                    loading={imageTabLoading}
                  >
                    查询图片
                  </Button>
                </div>
                <div className="history-images-body">
                  {imageTabLoading ? (
                    <div className="history-images-loading">
                      <Spin />
                    </div>
                  ) : imageTabRecords.length ? (
                    <div className="history-images-record-list">
                      {imageTabRecords.map((record, recordIndex) => (
                        <div
                          key={`${record.time || 'record'}-${recordIndex}`}
                          className="history-image-record"
                        >
                          <div className="history-image-record-header">
                            <span className="history-image-record-time">
                              {record.time || `记录 ${recordIndex + 1}`}
                            </span>
                          </div>
                          <div className="history-image-record-images">
                            {record.urls.map((url, index) => (
                              <div key={`${url}-${index}`} className="history-image-item">
                                <img
                                  src={url}
                                  alt={`历史图像 ${record.time || ''} 第 ${index + 1} 张`}
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="history-empty-wrapper">
                      <Empty description="所选日期暂无图片" image={Empty.PRESENTED_IMAGE_SIMPLE} />
                    </div>
                  )}
                </div>
              </div>
            ),
          },
        ]
      : []),
  ]

  return (
    <>
      {contextHolder}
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
            <Button
              type="primary"
              onClick={() => {
                if (!validateRangeWithinMonth()) return
                actions.query()
              }}
              loading={state.loading}
            >
              查询
            </Button>
            <Button
              onClick={() => {
                if (!validateRangeWithinMonth()) return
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
        <div className="history-tabs-container">
          <Tabs
            className="history-tabs"
            activeKey={activeTab}
            onChange={(key) => setActiveTab(key as 'table' | 'chart' | 'images')}
            items={tabsItems}
          />
        </div>
      </Modal>
      </ConfigProvider>
    </>
  )
}

export default HistoryRecordsModal
