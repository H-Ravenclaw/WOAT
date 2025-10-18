import { ReactNode } from 'react'

export interface DeviceAttr {
  field: string
  name?: string
  value?: string
  unit?: string
  [key: string]: any
}

export type ThemeColor = 'blue' | 'cyan' | 'yellow' | 'orange' | 'green' | 'purple'

export interface SurroundFrameProps {
  /** 要显示的数据对象 */
  data: Record<string, DeviceAttr>
  /** 标题（可选） */
  title?: string
  /** 主题颜色 */
  theme: ThemeColor
  /** 额外内容（显示在 extra 区域） */
  children?: ReactNode
}
