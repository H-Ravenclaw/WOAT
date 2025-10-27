/**
 * DictSelect 组件测试
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { DictSelect } from '../index'
import { useDict } from '../../../hooks/useDict'

// Mock useDict hook
vi.mock('../../../hooks/useDict')

describe('DictSelect', () => {
  const mockOptions = [
    { label: '正常', value: '1' },
    { label: '禁用', value: '0' },
  ]

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('应该渲染 Select 组件', () => {
    vi.mocked(useDict).mockReturnValue({
      loading: false,
      items: [],
      options: mockOptions,
      map: new Map(),
      getLabel: vi.fn(),
      getColor: vi.fn(),
      refresh: vi.fn(),
    })

    render(<DictSelect dictType="sys_status" data-testid="dict-select" />)

    expect(screen.getByTestId('dict-select')).toBeInTheDocument()
  })

  it('应该显示加载状态', () => {
    vi.mocked(useDict).mockReturnValue({
      loading: true,
      items: [],
      options: [],
      map: new Map(),
      getLabel: vi.fn(),
      getColor: vi.fn(),
      refresh: vi.fn(),
    })

    const { container } = render(<DictSelect dictType="sys_status" />)

    // Select 应该有 loading 属性
    const select = container.querySelector('.ant-select')
    expect(select).toBeInTheDocument()
  })

  it('应该显示字典选项', async () => {
    vi.mocked(useDict).mockReturnValue({
      loading: false,
      items: [],
      options: mockOptions,
      map: new Map(),
      getLabel: vi.fn(),
      getColor: vi.fn(),
      refresh: vi.fn(),
    })

    const { container } = render(<DictSelect dictType="sys_status" open />)

    await waitFor(() => {
      expect(screen.getByText('正常')).toBeInTheDocument()
      expect(screen.getByText('禁用')).toBeInTheDocument()
    })
  })

  it('应该使用自定义字段映射', () => {
    const customItems = [
      { id: 1, name: '选项1', code: 'option1', status: 1 },
      { id: 2, name: '选项2', code: 'option2', status: 1 },
    ]

    vi.mocked(useDict).mockReturnValue({
      loading: false,
      items: customItems as any,
      options: customItems.map(item => ({ label: item.name, value: item.code })),
      map: new Map(),
      getLabel: vi.fn(),
      getColor: vi.fn(),
      refresh: vi.fn(),
    })

    render(
      <DictSelect 
        dictType="custom_dict" 
        valueField="code"
        labelField="name"
        open
      />
    )

    expect(screen.getByText('选项1')).toBeInTheDocument()
    expect(screen.getByText('选项2')).toBeInTheDocument()
  })

  it('应该禁用 status=0 的选项', () => {
    const itemsWithDisabled = [
      { label: '启用', value: '1', status: 1 },
      { label: '禁用', value: '0', status: 0 },
    ]

    vi.mocked(useDict).mockReturnValue({
      loading: false,
      items: itemsWithDisabled as any,
      options: itemsWithDisabled,
      map: new Map(),
      getLabel: vi.fn(),
      getColor: vi.fn(),
      refresh: vi.fn(),
    })

    const { container } = render(<DictSelect dictType="sys_status" open />)

    const disabledOption = container.querySelector('.ant-select-item-option-disabled')
    expect(disabledOption).toBeInTheDocument()
  })

  it('应该支持过滤器', () => {
    const allOptions = [
      { label: '正常', value: '1', status: 1 },
      { label: '禁用', value: '0', status: 0 },
      { label: '删除', value: '2', status: 1 },
    ]

    vi.mocked(useDict).mockReturnValue({
      loading: false,
      items: allOptions as any,
      options: allOptions,
      map: new Map(),
      getLabel: vi.fn(),
      getColor: vi.fn(),
      refresh: vi.fn(),
    })

    render(
      <DictSelect
        dictType="sys_status"
        dictFilter={(item: any) => item.value !== '2'}
        open
      />
    )

    expect(screen.getByText('正常')).toBeInTheDocument()
    expect(screen.getByText('禁用')).toBeInTheDocument()
    expect(screen.queryByText('删除')).not.toBeInTheDocument()
  })

  it('应该支持多选模式', () => {
    vi.mocked(useDict).mockReturnValue({
      loading: false,
      items: [],
      options: mockOptions,
      map: new Map(),
      getLabel: vi.fn(),
      getColor: vi.fn(),
      refresh: vi.fn(),
    })

    const { container } = render(<DictSelect dictType="sys_status" mode="multiple" />)

    const select = container.querySelector('.ant-select-multiple')
    expect(select).toBeInTheDocument()
  })

  it('应该显示自定义 placeholder', () => {
    vi.mocked(useDict).mockReturnValue({
      loading: false,
      items: [],
      options: mockOptions,
      map: new Map(),
      getLabel: vi.fn(),
      getColor: vi.fn(),
      refresh: vi.fn(),
    })

    render(<DictSelect dictType="sys_status" placeholder="请选择状态" />)

    expect(screen.getByPlaceholderText('请选择状态')).toBeInTheDocument()
  })

  it('应该在没有数据时显示"暂无数据"', () => {
    vi.mocked(useDict).mockReturnValue({
      loading: false,
      items: [],
      options: [],
      map: new Map(),
      getLabel: vi.fn(),
      getColor: vi.fn(),
      refresh: vi.fn(),
    })

    render(<DictSelect dictType="sys_status" open />)

    expect(screen.getByText('暂无数据')).toBeInTheDocument()
  })

  it('应该支持禁用缓存', () => {
    vi.mocked(useDict).mockReturnValue({
      loading: false,
      items: [],
      options: mockOptions,
      map: new Map(),
      getLabel: vi.fn(),
      getColor: vi.fn(),
      refresh: vi.fn(),
    })

    render(<DictSelect dictType="sys_status" useCache={false} />)

    // 验证 useDict 被调用时传入 false
    expect(useDict).toHaveBeenCalledWith('sys_status', false)
  })
})

