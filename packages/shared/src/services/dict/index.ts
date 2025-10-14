/**
 * 字典服务 - 统一管理字典数据
 */

import { dictApi } from '../api/modules/system'
import type { DictItem, Option } from '../../types'

// ========================================
// 字典服务类
// ========================================

class DictService {
  private cache: Map<string, DictItem[]> = new Map()
  private loading: Map<string, boolean> = new Map()
  private promises: Map<string, Promise<DictItem[]>> = new Map()
  
  /**
   * 获取字典数据
   */
  async get(type: string, useCache: boolean = true): Promise<DictItem[]> {
    // 使用缓存
    if (useCache && this.cache.has(type)) {
      return this.cache.get(type)!
    }
    
    // 如果正在加载，返回现有的Promise
    if (this.loading.get(type)) {
      return this.promises.get(type)!
    }
    
    // 开始加载
    this.loading.set(type, true)
    
    const promise = dictApi.listData(type)
      .then(response => {
        const items = response.data || []
        this.cache.set(type, items)
        return items
      })
      .finally(() => {
        this.loading.delete(type)
        this.promises.delete(type)
      })
    
    this.promises.set(type, promise)
    return promise
  }
  
  /**
   * 获取字典选项（用于Select等组件）
   */
  async getOptions(type: string, useCache: boolean = true): Promise<Option[]> {
    const items = await this.get(type, useCache)
    return items.map(item => ({
      label: item.label,
      value: item.value,
      disabled: item.status === 'disabled'
    }))
  }
  
  /**
   * 获取字典值对应的标签
   */
  async getLabel(type: string, value: string | number): Promise<string> {
    const items = await this.get(type)
    const item = items.find(i => String(i.value) === String(value))
    return item?.label || String(value)
  }
  
  /**
   * 批量获取字典
   */
  async getBatch(types: string[]): Promise<Map<string, DictItem[]>> {
    const results = await Promise.all(
      types.map(type => this.get(type))
    )
    
    const map = new Map<string, DictItem[]>()
    types.forEach((type, index) => {
      map.set(type, results[index])
    })
    
    return map
  }
  
  /**
   * 清除缓存
   */
  clearCache(type?: string): void {
    if (type) {
      this.cache.delete(type)
    } else {
      this.cache.clear()
    }
  }
  
  /**
   * 刷新字典数据
   */
  async refresh(type: string): Promise<DictItem[]> {
    this.clearCache(type)
    return this.get(type, false)
  }
  
  /**
   * 获取字典Map（用于快速查找）
   */
  async getMap(type: string): Promise<Map<string | number, DictItem>> {
    const items = await this.get(type)
    const map = new Map<string | number, DictItem>()
    
    items.forEach(item => {
      map.set(item.value, item)
    })
    
    return map
  }
  
  /**
   * 获取字典颜色
   */
  async getColor(type: string, value: string | number): Promise<string | undefined> {
    const items = await this.get(type)
    const item = items.find(i => String(i.value) === String(value))
    return item?.color
  }
}

// ========================================
// 导出实例
// ========================================

export const dictService = new DictService()

export default dictService
