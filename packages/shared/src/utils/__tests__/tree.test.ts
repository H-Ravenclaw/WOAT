/**
 * 树形工具函数测试
 */

import { describe, it, expect } from 'vitest'
import {
  listToTree,
  treeToList,
  findTreeNode,
  filterTree,
  getTreeLeaves,
  getTreeParents,
  getTreeDepth,
  traverseTree,
  sortTree,
} from '../tree'

// 测试数据
const flatList = [
  { id: 1, parentId: 0, name: 'Root' },
  { id: 2, parentId: 1, name: 'Child 1' },
  { id: 3, parentId: 1, name: 'Child 2' },
  { id: 4, parentId: 2, name: 'Grandchild 1' },
  { id: 5, parentId: 2, name: 'Grandchild 2' },
]

describe('tree.ts', () => {
  describe('listToTree', () => {
    it('应该正确转换列表为树', () => {
      const tree = listToTree(flatList)
      
      expect(tree).toHaveLength(1)
      expect(tree[0].id).toBe(1)
      expect(tree[0].children).toHaveLength(2)
      expect(tree[0].children![0].children).toHaveLength(2)
    })

    it('应该支持自定义字段名', () => {
      const customList = [
        { key: 1, parent: 0, title: 'Root' },
        { key: 2, parent: 1, title: 'Child' },
      ]
      
      const tree = listToTree(customList, {
        idField: 'key',
        parentField: 'parent',
      })
      
      expect(tree).toHaveLength(1)
      expect(tree[0].key).toBe(1)
    })

    it('应该处理空数组', () => {
      const tree = listToTree([])
      expect(tree).toHaveLength(0)
    })
  })

  describe('treeToList', () => {
    it('应该正确转换树为列表', () => {
      const tree = listToTree(flatList)
      const list = treeToList(tree)
      
      expect(list).toHaveLength(5)
      expect(list.map(item => item.id)).toEqual([1, 2, 4, 5, 3])
    })

    it('应该处理空树', () => {
      const list = treeToList([])
      expect(list).toHaveLength(0)
    })
  })

  describe('findTreeNode', () => {
    it('应该找到指定节点', () => {
      const tree = listToTree(flatList)
      const node = findTreeNode(tree, node => node.id === 4)
      
      expect(node).toBeDefined()
      expect(node?.name).toBe('Grandchild 1')
    })

    it('应该在找不到时返回 null', () => {
      const tree = listToTree(flatList)
      const node = findTreeNode(tree, node => node.id === 999)
      
      expect(node).toBeNull()
    })
  })

  describe('filterTree', () => {
    it('应该过滤树节点', () => {
      const tree = listToTree(flatList)
      const filtered = filterTree(tree, node => node.id === 1 || node.id === 2)
      
      expect(filtered).toHaveLength(1)
      expect(filtered[0].children).toHaveLength(1)
    })

    it('应该返回匹配节点的所有祖先', () => {
      const tree = listToTree(flatList)
      // 保留包含 id=4 的路径
      const filtered = filterTree(tree, node => node.id === 4)
      
      expect(filtered).toHaveLength(1)
      expect(filtered[0].id).toBe(1)
    })
  })

  describe('getTreeLeaves', () => {
    it('应该获取所有叶子节点', () => {
      const tree = listToTree(flatList)
      const leaves = getTreeLeaves(tree)
      
      expect(leaves).toHaveLength(3)
      expect(leaves.map(node => node.id).sort()).toEqual([3, 4, 5])
    })
  })

  describe('getTreeParents', () => {
    it('应该获取所有父节点', () => {
      const tree = listToTree(flatList)
      const node = findTreeNode(tree, n => n.id === 4)
      const parents = getTreeParents(tree, node!)
      
      expect(parents).toHaveLength(2)
      expect(parents.map(n => n.id)).toEqual([1, 2])
    })

    it('应该返回空数组当节点是根节点', () => {
      const tree = listToTree(flatList)
      const parents = getTreeParents(tree, tree[0])
      
      expect(parents).toHaveLength(0)
    })
  })

  describe('getTreeDepth', () => {
    it('应该计算树的深度', () => {
      const tree = listToTree(flatList)
      const depth = getTreeDepth(tree)
      
      expect(depth).toBe(3)
    })

    it('应该返回 0 对于空树', () => {
      const depth = getTreeDepth([])
      expect(depth).toBe(0)
    })
  })

  describe('traverseTree', () => {
    it('应该遍历所有节点', () => {
      const tree = listToTree(flatList)
      const ids: number[] = []
      
      traverseTree(tree, node => {
        ids.push(node.id)
      })
      
      expect(ids).toHaveLength(5)
      expect(ids).toContain(1)
      expect(ids).toContain(2)
      expect(ids).toContain(3)
      expect(ids).toContain(4)
      expect(ids).toContain(5)
    })
  })

  describe('sortTree', () => {
    it('应该排序树节点', () => {
      const unsortedList = [
        { id: 1, parentId: 0, name: 'Root', sort: 2 },
        { id: 2, parentId: 1, name: 'Child B', sort: 2 },
        { id: 3, parentId: 1, name: 'Child A', sort: 1 },
      ]
      
      const tree = listToTree(unsortedList)
      const sorted = sortTree(tree, (a, b) => a.sort - b.sort)
      
      expect(sorted[0].children![0].id).toBe(3)
      expect(sorted[0].children![1].id).toBe(2)
    })
  })
})

