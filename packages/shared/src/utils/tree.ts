/**
 * 树形数据工具函数
 */

import type { TreeNode } from '../types'

/**
 * 列表转树形结构
 */
export function listToTree<T extends Record<string, any>>(
  list: T[],
  options: {
    idField?: string
    parentField?: string
    childrenField?: string
    rootValue?: any
  } = {}
): T[] {
  const {
    idField = 'id',
    parentField = 'parentId',
    childrenField = 'children',
    rootValue = null
  } = options
  
  const map = new Map<any, T>()
  const roots: T[] = []
  
  // 创建映射
  list.forEach(item => {
    map.set(item[idField], { ...item, [childrenField]: [] })
  })
  
  // 构建树
  list.forEach(item => {
    const node = map.get(item[idField])!
    const parentId = item[parentField]
    
    if (parentId === rootValue || parentId === undefined) {
      roots.push(node)
    } else {
      const parent = map.get(parentId)
      if (parent) {
        parent[childrenField].push(node)
      } else {
        roots.push(node) // 父节点不存在，作为根节点
      }
    }
  })
  
  return roots
}

/**
 * 树形结构转列表
 */
export function treeToList<T extends Record<string, any>>(
  tree: T[],
  childrenField: string = 'children'
): T[] {
  const result: T[] = []
  
  function traverse(nodes: T[]) {
    nodes.forEach(node => {
      const children = node[childrenField]
      const item = { ...node }
      delete item[childrenField]
      
      result.push(item)
      
      if (children && children.length > 0) {
        traverse(children)
      }
    })
  }
  
  traverse(tree)
  return result
}

/**
 * 查找树节点
 */
export function findTreeNode<T extends Record<string, any>>(
  tree: T[],
  predicate: (node: T) => boolean,
  childrenField: string = 'children'
): T | null {
  for (const node of tree) {
    if (predicate(node)) {
      return node
    }
    
    const children = node[childrenField]
    if (children && children.length > 0) {
      const found = findTreeNode(children, predicate, childrenField)
      if (found) return found
    }
  }
  
  return null
}

/**
 * 过滤树节点
 */
export function filterTree<T extends Record<string, any>>(
  tree: T[],
  predicate: (node: T) => boolean,
  childrenField: string = 'children'
): T[] {
  return tree
    .filter(predicate)
    .map(node => {
      const children = node[childrenField]
      if (children && children.length > 0) {
        return {
          ...node,
          [childrenField]: filterTree(children, predicate, childrenField)
        }
      }
      return node
    })
    .filter(node => {
      const children = node[childrenField]
      return !children || children.length > 0 || predicate(node)
    })
}

/**
 * 获取树的所有叶子节点
 */
export function getTreeLeaves<T extends Record<string, any>>(
  tree: T[],
  childrenField: string = 'children'
): T[] {
  const leaves: T[] = []
  
  function traverse(nodes: T[]) {
    nodes.forEach(node => {
      const children = node[childrenField]
      if (!children || children.length === 0) {
        leaves.push(node)
      } else {
        traverse(children)
      }
    })
  }
  
  traverse(tree)
  return leaves
}

/**
 * 获取节点的所有父节点
 */
export function getTreeParents<T extends Record<string, any>>(
  tree: T[],
  targetId: any,
  idField: string = 'id',
  childrenField: string = 'children'
): T[] {
  const parents: T[] = []
  
  function findPath(nodes: T[], path: T[]): boolean {
    for (const node of nodes) {
      const newPath = [...path, node]
      
      if (node[idField] === targetId) {
        parents.push(...path)
        return true
      }
      
      const children = node[childrenField]
      if (children && children.length > 0) {
        if (findPath(children, newPath)) {
          return true
        }
      }
    }
    
    return false
  }
  
  findPath(tree, [])
  return parents
}

/**
 * 获取树的深度
 */
export function getTreeDepth<T extends Record<string, any>>(
  tree: T[],
  childrenField: string = 'children'
): number {
  if (!tree || tree.length === 0) return 0
  
  let maxDepth = 0
  
  function traverse(nodes: T[], depth: number) {
    maxDepth = Math.max(maxDepth, depth)
    
    nodes.forEach(node => {
      const children = node[childrenField]
      if (children && children.length > 0) {
        traverse(children, depth + 1)
      }
    })
  }
  
  traverse(tree, 1)
  return maxDepth
}

/**
 * 遍历树
 */
export function traverseTree<T extends Record<string, any>>(
  tree: T[],
  callback: (node: T, parent: T | null, level: number) => void,
  childrenField: string = 'children'
): void {
  function traverse(nodes: T[], parent: T | null, level: number) {
    nodes.forEach(node => {
      callback(node, parent, level)
      
      const children = node[childrenField]
      if (children && children.length > 0) {
        traverse(children, node, level + 1)
      }
    })
  }
  
  traverse(tree, null, 0)
}

/**
 * 排序树节点
 */
export function sortTree<T extends Record<string, any>>(
  tree: T[],
  compareFn: (a: T, b: T) => number,
  childrenField: string = 'children'
): T[] {
  return tree
    .sort(compareFn)
    .map(node => {
      const children = node[childrenField]
      if (children && children.length > 0) {
        return {
          ...node,
          [childrenField]: sortTree(children, compareFn, childrenField)
        }
      }
      return node
    })
}
