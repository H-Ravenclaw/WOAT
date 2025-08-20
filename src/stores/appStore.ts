import { create } from 'zustand'

export interface BreadcrumbItem {
  title: string
  path?: string
}

export interface TaskBarItem {
  key: string
  title: string
  path: string
  closable?: boolean
  active?: boolean
}

interface AppState {
  selectedKeys: string[]
  openKeys: string[]
  breadcrumb: BreadcrumbItem[]
  taskBar: TaskBarItem[]

  setSelectedKeys: (keys: string[]) => void
  setOpenKeys: (keys: string[]) => void
  setBreadcrumb: (items: BreadcrumbItem[]) => void

  addTask: (item: TaskBarItem) => void
  removeTask: (key: string) => void
  activateTask: (key: string) => void
}

export const useAppStore = create<AppState>((set, get) => ({
  selectedKeys: [],
  openKeys: [],
  breadcrumb: [],
  taskBar: [],

  setSelectedKeys: (keys) => set({ selectedKeys: keys }),
  setOpenKeys: (keys) => set({ openKeys: keys }),
  setBreadcrumb: (items) => set({ breadcrumb: items }),

  addTask: (item) => {
    const exists = get().taskBar.some(t => t.key === item.key)
    set({ taskBar: exists ? get().taskBar.map(t => ({ ...t, active: t.key === item.key })) : [...get().taskBar.map(t => ({ ...t, active: false })), { ...item, active: true }] })
  },
  removeTask: (key) => set({ taskBar: get().taskBar.filter(t => t.key !== key) }),
  activateTask: (key) => set({ taskBar: get().taskBar.map(t => ({ ...t, active: t.key === key })) }),
}))
