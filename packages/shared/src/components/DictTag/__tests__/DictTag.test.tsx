/**
 * DictTag 组件测试
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { DictTag, DictTagGroup } from '../index'
import { useDict } from '../../../hooks/useDict'
import type { DictItem } from '../../../types'

// Mock useDict hook
vi.mock('../../../hooks/useDict')

describe('DictTag', () => {
  const mockDictItems: DictItem[] = [
    {
      id: 1,
      type: 'sys_status',
      label: '正常',
      value: '1',
      sort: 1,
      status: 1,
      color: 'green',
      createTime: '2024-01-01',
    },
    {
      id: 2,
      type: 'sys_status',
      label: '禁用',
      value: '0',
      sort: 2,
      status: 1,
      color: 'red',
      createTime: '2024-01-01',
    },
  ]

  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('DictTag', () => {
    it('应该显示字典标签', () => {
      vi.mocked(useDict).mockReturnValue({
        loading: false,
        items: mockDictItems,
        options: [],
        map: new Map(),
        getLabel: vi.fn(),
        getColor: vi.fn(),
        refresh: vi.fn(),
      })

      render(<DictTag dictType="sys_status" value="1" />)

      expect(screen.getByText('正常')).toBeInTheDocument()
    })

    it('应该使用字典项中的颜色', () => {
      vi.mocked(useDict).mockReturnValue({
        loading: false,
        items: mockDictItems,
        options: [],
        map: new Map(),
        getLabel: vi.fn(),
        getColor: vi.fn(),
        refresh: vi.fn(),
      })

      const { container } = render(<DictTag dictType="sys_status" value="1" />)

      const tag = container.querySelector('.ant-tag')
      expect(tag).toHaveClass('ant-tag-green')
    })

    it('应该在找不到字典项时显示默认标签', () => {
      vi.mocked(useDict).mockReturnValue({
        loading: false,
        items: mockDictItems,
        options: [],
        map: new Map(),
        getLabel: vi.fn(),
        getColor: vi.fn(),
        refresh: vi.fn(),
      })

      render(<DictTag dictType="sys_status" value="999" />)

      expect(screen.getByText('999')).toBeInTheDocument()
    })

    it('应该使用自定义默认标签', () => {
      vi.mocked(useDict).mockReturnValue({
        loading: false,
        items: mockDictItems,
        options: [],
        map: new Map(),
        getLabel: vi.fn(),
        getColor: vi.fn(),
        refresh: vi.fn(),
      })

      render(
        <DictTag 
          dictType="sys_status" 
          value="999" 
          defaultLabel="未知状态"
        />
      )

      expect(screen.getByText('未知状态')).toBeInTheDocument()
    })

    it('应该使用自定义颜色映射', () => {
      vi.mocked(useDict).mockReturnValue({
        loading: false,
        items: mockDictItems,
        options: [],
        map: new Map(),
        getLabel: vi.fn(),
        getColor: vi.fn(),
        refresh: vi.fn(),
      })

      const colorMap = {
        '1': 'blue',
        '0': 'orange',
      }

      const { container } = render(
        <DictTag 
          dictType="sys_status" 
          value="1"
          colorMap={colorMap}
        />
      )

      const tag = container.querySelector('.ant-tag')
      expect(tag).toHaveClass('ant-tag-blue')
    })

    it('应该使用预设的状态颜色', () => {
      vi.mocked(useDict).mockReturnValue({
        loading: false,
        items: [],
        options: [],
        map: new Map(),
        getLabel: vi.fn(),
        getColor: vi.fn(),
        refresh: vi.fn(),
      })

      const { container: container1 } = render(
        <DictTag dictType="test" value={1} />
      )
      expect(container1.querySelector('.ant-tag-success')).toBeInTheDocument()

      const { container: container2 } = render(
        <DictTag dictType="test" value={0} />
      )
      expect(container2.querySelector('.ant-tag-default')).toBeInTheDocument()

      const { container: container3 } = render(
        <DictTag dictType="test" value="enabled" />
      )
      expect(container3.querySelector('.ant-tag-success')).toBeInTheDocument()
    })

    it('应该支持自定义字段映射', () => {
      const customItems = [
        {
          id: 1,
          type: 'custom',
          name: '自定义标签',
          code: 'custom1',
          sort: 1,
          status: 1,
          tagColor: 'purple',
          createTime: '2024-01-01',
        },
      ]

      vi.mocked(useDict).mockReturnValue({
        loading: false,
        items: customItems as any,
        options: [],
        map: new Map(),
        getLabel: vi.fn(),
        getColor: vi.fn(),
        refresh: vi.fn(),
      })

      const { container } = render(
        <DictTag
          dictType="custom"
          value="custom1"
          valueField="code"
          labelField="name"
          colorField="tagColor"
        />
      )

      expect(screen.getByText('自定义标签')).toBeInTheDocument()
      const tag = container.querySelector('.ant-tag')
      expect(tag).toHaveClass('ant-tag-purple')
    })

    it('应该支持禁用缓存', () => {
      vi.mocked(useDict).mockReturnValue({
        loading: false,
        items: mockDictItems,
        options: [],
        map: new Map(),
        getLabel: vi.fn(),
        getColor: vi.fn(),
        refresh: vi.fn(),
      })

      render(<DictTag dictType="sys_status" value="1" useCache={false} />)

      expect(useDict).toHaveBeenCalledWith('sys_status', false)
    })
  })

  describe('DictTagGroup', () => {
    it('应该显示多个标签', () => {
      vi.mocked(useDict).mockReturnValue({
        loading: false,
        items: mockDictItems,
        options: [],
        map: new Map(),
        getLabel: vi.fn(),
        getColor: vi.fn(),
        refresh: vi.fn(),
      })

      render(<DictTagGroup dictType="sys_status" values={['1', '0']} />)

      expect(screen.getByText('正常')).toBeInTheDocument()
      expect(screen.getByText('禁用')).toBeInTheDocument()
    })

    it('应该限制显示数量', () => {
      vi.mocked(useDict).mockReturnValue({
        loading: false,
        items: mockDictItems,
        options: [],
        map: new Map(),
        getLabel: vi.fn(),
        getColor: vi.fn(),
        refresh: vi.fn(),
      })

      render(
        <DictTagGroup 
          dictType="sys_status" 
          values={['1', '0', '2']} 
          maxCount={2}
        />
      )

      expect(screen.getByText('正常')).toBeInTheDocument()
      expect(screen.getByText('禁用')).toBeInTheDocument()
      expect(screen.getByText('+1')).toBeInTheDocument()
    })

    it('应该处理空数组', () => {
      vi.mocked(useDict).mockReturnValue({
        loading: false,
        items: mockDictItems,
        options: [],
        map: new Map(),
        getLabel: vi.fn(),
        getColor: vi.fn(),
        refresh: vi.fn(),
      })

      const { container } = render(
        <DictTagGroup dictType="sys_status" values={[]} />
      )

      const tags = container.querySelectorAll('.ant-tag')
      expect(tags).toHaveLength(0)
    })
  })
})

