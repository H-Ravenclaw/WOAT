/**
 * 菜单权限分配弹窗组件
 * 使用前端菜单结构展示，但与后端菜单ID映射
 */

import React, { useState, useEffect, useMemo } from 'react'
import { Modal, Tree, Checkbox, Space, Button, Spin, App } from 'antd'
import type { DataNode } from 'antd/es/tree'
import { menuItems as allMenuItems } from '@/components/layouts/menuConfig'
import { 
  menuIdMapping, 
  menuActionsMap, 
  convertKeysToMenuIds, 
  convertIdsToKeys 
} from '@/components/layouts/menuMapping'
import { roleApi } from '@shared'
import { showErrorMessage } from '@/shared'

interface MenuPermissionModalProps {
  visible: boolean
  roleId: string | number | null
  onClose: () => void
  onSuccess?: () => void
}

export const MenuPermissionModal: React.FC<MenuPermissionModalProps> = ({
  visible,
  roleId,
  onClose,
  onSuccess
}) => {
  const { message } = App.useApp()
  const [loading, setLoading] = useState(false)
  const [checkedKeys, setCheckedKeys] = useState<React.Key[]>([])
  const [expandedKeys, setExpandedKeys] = useState<React.Key[]>([])
  const [autoExpandParent, setAutoExpandParent] = useState(true)
  const [retainedMenuIds, setRetainedMenuIds] = useState<number[]>([])

  // 转换前端菜单配置为Tree组件需要的格式，包含操作权限
  const treeData = useMemo(() => {
    const hiddenMenuKeys: string[] = ['delivery', 'message-config', 'delivery-target', 'delivery-record']
    const forcedLeafKeys = new Set(['devices', 'gateways'])

    const convertMenuToTreeData = (items: any[]): DataNode[] => {
      return items
        .filter(item => {
          // 过滤掉分隔线和其他非菜单项
          if (!item || item.type === 'divider') return false
          // 过滤掉隐藏的菜单
          if (hiddenMenuKeys.includes(item.key)) return false
          // 只显示有映射的菜单项
          return item.key && menuIdMapping[item.key]
        })
        .map(item => {
          const children: DataNode[] = []
          
          // 如果有子菜单，递归处理
          const shouldTreatAsLeaf = forcedLeafKeys.has(item.key)

          if (item.children && !shouldTreatAsLeaf) {
            children.push(...convertMenuToTreeData(item.children))
          }

          // 如果是叶子菜单（或被强制视为叶子），添加操作权限
          if ((shouldTreatAsLeaf || !item.children) && menuActionsMap[item.key]) {
            const actions = menuActionsMap[item.key].map(action => ({
              title: action.label,
              key: action.key,
              // 操作权限为叶子节点，没有children
            }))
            children.push(...actions)
          }
          
          return {
            title: item.label,
            key: item.key,
            children: children.length > 0 ? children : undefined
          }
        })
    }
    
    return convertMenuToTreeData(allMenuItems || [])
  }, [])

  // 获取所有节点的key
  const getAllKeys = (data: DataNode[]): React.Key[] => {
    const keys: React.Key[] = []
    const traverse = (nodes: DataNode[]) => {
      nodes.forEach(node => {
        keys.push(node.key)
        if (node.children) {
          traverse(node.children)
        }
      })
    }
    traverse(data)
    return keys
  }

  const findNodeInTree = (data: DataNode[], targetKey: React.Key): DataNode | undefined => {
    for (const node of data) {
      if (node.key === targetKey) return node
      if (node.children) {
        const found = findNodeInTree(node.children, targetKey)
        if (found) return found
      }
    }
    return undefined
  }

  // 加载角色已有的菜单权限
  const loadRoleMenus = async () => {
    if (!roleId) return
    
    setLoading(true)
    try {
      const response = await roleApi.menus({ id: roleId })
      const menuIds = ((response as any)?.data?.menuIds || []).map((id: number | string) => Number(id))
      
      // 将后端菜单ID转换为前端菜单key
      const frontendKeys = convertIdsToKeys(menuIds)
      const treeKeySet = new Set(getAllKeys(treeData))
      const visibleKeys = frontendKeys.filter(key => treeKeySet.has(key))
      setCheckedKeys(visibleKeys)
      
      const mappedIds = new Set(convertKeysToMenuIds(visibleKeys))
      const extraMenuIds = menuIds.filter((id: number) => !mappedIds.has(id))
      setRetainedMenuIds(extraMenuIds)
      
      // 展开所有有权限的父节点
      const parentKeys = visibleKeys.filter(key => {
        const node = findNodeInTree(treeData, key)
        return node && node.children && node.children.length > 0
      })
      setExpandedKeys(parentKeys)
    } catch (error) {
      showErrorMessage(message, error, '加载菜单权限失败')
    } finally {
      setLoading(false)
    }
  }

  // 弹窗打开时加载数据
  useEffect(() => {
    if (visible && roleId) {
      loadRoleMenus()
    }
  }, [visible, roleId])

  // 提交菜单权限
  const handleSubmit = async () => {
    setLoading(true)
    try {
      // 将前端 key（包括菜单key和操作key）转换为后端 menuId
      const mappedMenuIds = convertKeysToMenuIds(checkedKeys as string[])
      const backendMenuIds = Array.from(new Set([...(retainedMenuIds || []), ...mappedMenuIds]))
      
      // 调用后端API保存权限
      await roleApi.assignPermissions(roleId!, backendMenuIds)
      
      message.success('菜单权限分配成功')
      onSuccess?.()
      onClose()
    } catch (error) {
      showErrorMessage(message, error, '菜单权限分配失败')
    } finally {
      setLoading(false)
    }
  }

  // Tree组件事件处理
  const onCheck = (checkedKeys: any) => {
    setCheckedKeys(checkedKeys)
  }

  const onExpand = (expandedKeys: React.Key[]) => {
    setExpandedKeys(expandedKeys)
    setAutoExpandParent(false)
  }

  // 全选/全不选
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const allKeys = getAllKeys(treeData)
      setCheckedKeys(allKeys)
      setExpandedKeys(allKeys)
    } else {
      setCheckedKeys([])
    }
  }

  // 展开/收起全部
  const handleExpandAll = (expand: boolean) => {
    if (expand) {
      const allKeys = getAllKeys(treeData)
      setExpandedKeys(allKeys)
    } else {
      setExpandedKeys([])
    }
  }

  return (
    <Modal
      title="分配菜单权限"
      open={visible}
      onCancel={onClose}
      onOk={handleSubmit}
      width={700}
      destroyOnHidden
      confirmLoading={loading}
    >
      <Spin spinning={loading}>
        <Space direction="vertical" style={{ width: '100%' }}>
          <div style={{ color: '#666', fontSize: '12px', marginBottom: '8px' }}>
            提示：选择菜单会自动包含该菜单下的所有操作权限（新增、编辑、删除等）
          </div>
          <Space>
            <Checkbox
              onChange={(e) => handleSelectAll(e.target.checked)}
              checked={checkedKeys.length === getAllKeys(treeData).length && checkedKeys.length > 0}
            >
              全选/全不选
            </Checkbox>
            <Button size="small" onClick={() => handleExpandAll(true)}>
              展开全部
            </Button>
            <Button size="small" onClick={() => handleExpandAll(false)}>
              收起全部
            </Button>
          </Space>
          
          <Tree
            checkable
            checkedKeys={checkedKeys}
            expandedKeys={expandedKeys}
            autoExpandParent={autoExpandParent}
            onCheck={onCheck}
            onExpand={onExpand}
            treeData={treeData}
            style={{ 
              maxHeight: '400px', 
              overflow: 'auto',
              border: '1px solid #f0f0f0',
              borderRadius: '4px',
              padding: '8px'
            }}
          />
        </Space>
      </Spin>
    </Modal>
  )
}
