import React, { createContext, useCallback, useMemo, useRef, useContext, useState } from 'react'

// 轻量事件总线
function createEmitter() {
  const map = new Map<string, Array<(payload?: any) => void>>()
  const on = (evt: string, handler: (payload?: any) => void) => {
    const arr = map.get(evt) || []
    arr.push(handler)
    map.set(evt, arr)
    return () => off(evt, handler)
  }
  const off = (evt: string, handler: (payload?: any) => void) => {
    const arr = map.get(evt)
    if (!arr) return
    const idx = arr.indexOf(handler)
    if (idx >= 0) arr.splice(idx, 1)
  }
  const emit = (evt: string, payload?: any) => {
    const arr = map.get(evt) || []
    arr.slice().forEach((fn) => {
      try {
        fn(payload)
      } catch (e) {
        // 不影响其他订阅者
        console.error('[LinkViewEmitter] handler error:', e)
      }
    })
  }
  const clear = () => map.clear()
  return { on, off, emit, clear }
}

export type LinkViewSelection<Row = any> = {
  keys: Array<string | number>
  rows: Row[]
}

export type LinkViewContextValue = {
  // 状态
  getSearch: <T extends Record<string, any> = Record<string, any>>() => T
  setSearch: (partial: Record<string, any>, options?: { replace?: boolean }) => void
  getSelection: <Row = any>() => LinkViewSelection<Row>
  setSelection: <Row = any>(selection?: LinkViewSelection<Row>) => void
  // 事件
  on: (evt: string, handler: (payload?: any) => void) => () => void
  off: (evt: string, handler: (payload?: any) => void) => void
  emit: (evt: string, payload?: any) => void
  // 常用动作
  reload: (tag?: string) => void
  openModal: (payload?: any) => void
  closeModal: () => void
}

export const LinkViewContext = createContext<LinkViewContextValue | null>(null)

export function LinkViewProvider({ children, initialSearch = {} as Record<string, any> }: { children: React.ReactNode; initialSearch?: Record<string, any> }) {
  const emitterRef = useRef(createEmitter())
  const [search, setSearchState] = useState<Record<string, any>>(initialSearch)
  const selectionRef = useRef<LinkViewSelection>({ keys: [], rows: [] })

  const setSearch = useCallback((partial: Record<string, any>, options?: { replace?: boolean }) => {
    setSearchState((prev) => {
      const next = options?.replace ? { ...partial } : { ...prev, ...partial }
      // 通知订阅者筛选变化
      emitterRef.current.emit('search-change', next)
      return next
    })
  }, [])

  const getSearch = useCallback(<T extends Record<string, any> = Record<string, any>>(): T => {
    return search as T
  }, [search])

  const setSelection = useCallback(<Row = any>(selection?: LinkViewSelection<Row>) => {
    selectionRef.current = (selection as LinkViewSelection<Row>) || { keys: [], rows: [] }
  }, [])

  const getSelection = useCallback(<Row = any>(): LinkViewSelection<Row> => {
    return selectionRef.current as LinkViewSelection<Row>
  }, [])

  const on = useCallback((evt: string, handler: (payload?: any) => void) => {
    return emitterRef.current.on(evt, handler)
  }, [])

  const off = useCallback((evt: string, handler: (payload?: any) => void) => {
    emitterRef.current.off(evt, handler)
  }, [])

  const emit = useCallback((evt: string, payload?: any) => {
    emitterRef.current.emit(evt, payload)
  }, [])

  const reload = useCallback(
    (tag?: string) => {
      emit('reload', { tag, params: getSearch() })
    },
    [emit, getSearch]
  )

  const value = useMemo<LinkViewContextValue>(
    () => ({
      getSearch,
      setSearch,
      getSelection,
      setSelection,
      on,
      off,
      emit,
      reload,
      openModal: (payload?: any) => emit('open-modal', payload),
      closeModal: () => emit('close-modal'),
    }),
    [getSearch, setSearch, getSelection, setSelection, on, off, emit, reload]
  )

  return <LinkViewContext.Provider value={value}>{children}</LinkViewContext.Provider>
}

export function useLinkView(): LinkViewContextValue {
  const ctx = useContext(LinkViewContext)
  if (!ctx) throw new Error('useLinkView must be used within LinkViewProvider')
  return ctx
}
