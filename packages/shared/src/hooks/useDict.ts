/**
 * 字典Hook
 */

import { useState, useEffect } from 'react'
import { dictService } from '../services/dict'
import type { DictItem, Option } from '../types'

export function useDict(type: string | string[], immediate: boolean = true) {
  const [loading, setLoading] = useState(false)
  const [items, setItems] = useState<DictItem[]>([])
  const [options, setOptions] = useState<Option[]>([])
  const [map, setMap] = useState<Map<string, DictItem[]>>(new Map())
  
  useEffect(() => {
    if (!immediate || !type) return
    
    const load = async () => {
      setLoading(true)
      
      try {
        if (Array.isArray(type)) {
          // 批量加载
          const result = await dictService.getBatch(type)
          setMap(result)
          
          // 设置第一个字典的数据
          if (type.length > 0) {
            const firstItems = result.get(type[0]) || []
            setItems(firstItems)
            setOptions(firstItems.map(item => ({
              label: item.label,
              value: item.value
            })))
          }
        } else {
          // 单个加载
          const dictItems = await dictService.get(type)
          setItems(dictItems)
          setOptions(dictItems.map(item => ({
            label: item.label,
            value: item.value
          })))
          
          // 也设置到map中
          const newMap = new Map()
          newMap.set(type, dictItems)
          setMap(newMap)
        }
      } catch (error) {
        console.error('加载字典失败:', error)
      } finally {
        setLoading(false)
      }
    }
    
    load()
  }, [type, immediate])
  
  const getLabel = (value: string | number, dictType?: string): string => {
    const targetItems = dictType ? (map.get(dictType) || []) : items
    const item = targetItems.find(i => String(i.value) === String(value))
    return item?.label || String(value)
  }
  
  const getColor = (value: string | number, dictType?: string): string | undefined => {
    const targetItems = dictType ? (map.get(dictType) || []) : items
    const item = targetItems.find(i => String(i.value) === String(value))
    return item?.color
  }
  
  const refresh = async () => {
    if (Array.isArray(type)) {
      await Promise.all(type.map(t => dictService.refresh(t)))
    } else {
      await dictService.refresh(type)
    }
  }
  
  return {
    loading,
    items,
    options,
    map,
    getLabel,
    getColor,
    refresh
  }
}
