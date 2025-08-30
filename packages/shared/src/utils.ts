// Placeholder shared utilities
export function noop(): void {}

export function assert(condition: any, message = 'Assertion failed'): asserts condition {
  if (!condition) throw new Error(message)
}

// Map hierarchical org-like nodes to AntD TreeSelect treeData format.
// Filters out nodes without a valid id to avoid "TreeNode value undefined" warnings.
export function mapOrgTree(nodes: any[]): any[] {
  if (!Array.isArray(nodes)) return []
  const map = (arr: any[]): any[] =>
    arr
      .filter((n) => n && (n.id !== undefined && n.id !== null))
      .map((n) => ({
        title: n.name,
        value: String(n.id),
        key: String(n.id),
        children: Array.isArray(n.children) ? map(n.children) : undefined,
      }))
  return map(nodes)
}
