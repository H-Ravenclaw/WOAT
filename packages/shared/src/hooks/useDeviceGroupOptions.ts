/**
 * 动态加载设备分组树形选项
 * 用于树形选择组件
 */

import { useState, useEffect } from 'react'
import { deviceGroupApi } from '../services/api/modules/iot'
import type { TreeNode } from '../types'

export type DeviceGroupTreeNode = TreeNode

export interface UseDeviceGroupOptionsOptions {
  productId?: string | number // 过滤产品
  autoLoad?: boolean // 是否自动加载，默认 true
}

export function useDeviceGroupOptions(options: UseDeviceGroupOptionsOptions = {}) {
  const { productId, autoLoad = true } = options
  const [groupOptions, setGroupOptions] = useState<DeviceGroupTreeNode[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const loadDeviceGroups = async () => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await deviceGroupApi.getTree(productId)
      const groups = response.data || []
      
      // 转换为树形选择器格式
      const convertToTreeData = (nodes: any[]): DeviceGroupTreeNode[] => {
        return nodes
          .filter((node: any) => node.id !== undefined && node.id !== null) // 过滤无效节点
          .map((node: any) => {
            const label = node.name || node.label || `分组-${node.id}`
            const nodeId = String(node.id) // 确保 ID 是字符串
            
            // 递归转换子节点
            const convertedChildren = node.children && node.children.length > 0
              ? convertToTreeData(node.children)
              : undefined
            
            return {
              title: label,
              label: label,
              value: nodeId,
              key: nodeId,
              children: convertedChildren
            }
          })
      }
      
      const treeData = convertToTreeData(groups)
      setGroupOptions(treeData)
      return treeData
    } catch (err) {
      const error = err as Error
      setError(error)
      console.error('加载设备分组失败:', error)
      return []
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (autoLoad) {
      loadDeviceGroups()
    }
  }, [productId, autoLoad])

  return {
    groupOptions,
    loading,
    error,
    reload: loadDeviceGroups
  }
}

