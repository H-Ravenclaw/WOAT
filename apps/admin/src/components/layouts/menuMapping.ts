/**
 * 前端菜单与后端权限字符串映射配置
 * Admin 使用前端自定义菜单，需要将后端权限字符串映射到前端菜单 key
 * 后端权限格式: 'core:admin:add', 'iot:device:view' 等
 */

// ========================================
// 后端权限字符串 → 前端菜单/操作 key 的映射
// ========================================

/**
 * 后端权限字符串 → 前端 key 的映射表
 * 用于将后端返回的权限字符串转换为前端可以使用的 key
 */
export const backendPermToFrontendKeyMap: Record<string, string> = {
  // ==== 查看权限（用于菜单显示和操作权限） ====
  
  // 用户管理
  'core:admin:view': 'users:view',
  'core:admin:add': 'users:add',
  'core:admin:edit': 'users:edit',
  'core:admin:del': 'users:delete',
  'core:admin:pwd': 'users:reset-password',
  'core:admin:assignRole': 'users:assign-role',
  
  // 角色管理
  'core:role:view': 'roles:view',
  'core:role:add': 'roles:add',
  'core:role:edit': 'roles:edit',
  'core:role:del': 'roles:delete',
  'core:role:assignMenu': 'roles:assign-menu',
  'core:role:assignData': 'roles:assign-data',
  
  // 机构管理
  'core:org:view': 'orgs:view',
  'core:org:add': 'orgs:add',
  'core:org:edit': 'orgs:edit',
  'core:org:del': 'orgs:delete',
  
  // 产品管理
  'iot:product:view': 'products:view',
  'iot:product:add': 'products:add',
  'iot:product:edit': 'products:edit',
  'iot:product:del': 'products:delete',
  'iot:product:model': 'products:config',
  'iot:product:switch': 'products:status',
  'iot:product:assign': 'products:assign',
  
  // 设备管理
  'iot:dtuchild:view': 'devices-dtu:view',
  'iot:dtuchild:add': 'devices-dtu:add',
  'iot:dtuchild:edit': 'devices-dtu:edit',
  'iot:dtuchild:del': 'devices-dtu:delete',
  'iot:dtuchild:assign': 'devices-dtu:assign',
  
  // 网关管理（DTU）
  'iot:dtu:view': 'gateways-dtu:view',
  'iot:dtu:add': 'gateways-dtu:add',
  'iot:dtu:edit': 'gateways-dtu:edit',
  'iot:dtu:del': 'gateways-dtu:delete',
  'iot:dtu:assign': 'gateways-dtu:assign',
  'iot:dtu:child': 'devices',
  
  // 设备分组
  'iot:deviceGroup:view': 'device-groups:view',
  'iot:deviceGroup:add': 'device-groups:add',
  'iot:deviceGroup:edit': 'device-groups:edit',
  'iot:deviceGroup:del': 'device-groups:delete',
  'iot:deviceGroup:assign': 'device-groups:assign',
  
  // 大屏管理
  'iot:dashboard:view': 'dashboards:view',
  'iot:dashboard:add': 'dashboards:add',
  'iot:dashboard:edit': 'dashboards:edit',
  'iot:dashboard:delete': 'dashboards:delete',
  'iot:dashboard:assign': 'dashboards:assign',
  
  // 告警管理
  'iot:eventSource:view': 'alarm-event-source:view',
  'iot:eventSource:add': 'alarm-event-source:add',
  'iot:eventSource:edit': 'alarm-event-source:edit',
  'iot:eventSource:del': 'alarm-event-source:delete',
  'iot:eventSource:config': 'alarm-event-source:config',
  'iot:eventSource:switch': 'alarm-event-source:switch',
  'iot:eventSource:assign': 'alarm-event-source:assign',
  'iot:linkage:view': 'alarm-scene-linkage:view',
  'iot:linkage:add': 'alarm-scene-linkage:add',
  'iot:linkage:edit': 'alarm-scene-linkage:edit',
  'iot:linkage:del': 'alarm-scene-linkage:delete',
  'iot:linkage:switch': 'alarm-scene-linkage:switch',
  'iot:linkage:assign': 'alarm-scene-linkage:assign',
  'iot:linkage:rule': 'alarm-scene-linkage:config',
  'iot:warnRecord:view': 'alarm-records:view',
  'iot:alarm:add': 'alarm-config:add',
  'iot:alarm:edit': 'alarm-config:edit',
  'iot:alarm:del': 'alarm-config:delete',
  
  // 消息配置
  'iot:warnConfig:view': 'message-config:view',
  'iot:warnConfig:add': 'message-config:add',
  'iot:warnConfig:edit': 'message-config:edit',
  'iot:warnConfig:del': 'message-config:delete',
  
  // 送达目标
  'iot:messageTemplate:view': 'delivery-target:view',
  'iot:messageTemplate:add': 'delivery-target:add',
  'iot:messageTemplate:edit': 'delivery-target:edit',
  'iot:messageTemplate:del': 'delivery-target:delete',
  
  // 送达记录操作权限
  'iot:deliveryRecord:view': 'delivery-record:view',
  'iot:deliveryRecord:export': 'delivery-record:export',
  'iot:deliveryRecord:detail': 'delivery-record:detail',

  // 密钥管理
  'core:api-keys:view': 'api-keys:view',
  'core:api-keys:add': 'api-keys:add',
  'core:api-keys:edit': 'api-keys:edit',
  'core:api-keys:del': 'api-keys:delete',
}

/**
 * 前端 key → 后端权限字符串的反向映射
 */
export const frontendKeyToBackendPermMap: Record<string, string> = Object.entries(
  backendPermToFrontendKeyMap
).reduce((acc, [backendPerm, frontendKey]) => {
  acc[frontendKey] = backendPerm
  return acc
}, {} as Record<string, string>)

// ========================================
// 兼容性支持：保留旧的 menuId 映射（用于 MenuPermissionModal）
// ========================================

/**
 * 前端菜单 key → 后端菜单 ID 的映射
 * 
 * 重要说明：
 * - menuIdMapping：菜单本身的ID，用于控制**是否显示菜单**
 * - actionIdMapping：操作权限的ID，用于控制**具体操作权限**（如 :view, :add, :edit）
 * - 这两者是不同的权限实体！
 * 
 * 例如：
 * - menuIdMapping['products'] = 1266  // 控制是否显示"产品管理"菜单
 * - actionIdMapping['products:view'] = 1069  // 控制是否能查看产品列表
 * 
 * 仅用于 MenuPermissionModal 组件中的菜单选择
 * TODO: 后续考虑移除此映射，直接使用后端的菜单树
 */
export const forcedLeafMenuKeys = new Set<string>(['devices', 'gateways'])

export const menuIdMapping: Record<string, number> = {
  'products': 1266,  // 产品管理菜单ID
  'gateways': 1441,
  'device-groups': 1367,  // 设备分组菜单ID
  'devices': 1446,  // 设备管理菜单ID（对应 DTU 子设备）
  'dashboards': 1483, // 大屏菜单ID
  'alarm': 1373,
  'alarm-config': 1391,
  'alarm-event-source': 1379,  // 事件源菜单ID
  'alarm-scene-linkage': 1384,  // 场景联动菜单ID
  'alarm-records': 1386,  // 告警记录菜单ID
  'delivery': 1385,
  'message-config': 1391,
  'delivery-target': 1114, // 未使用，未验证
  'delivery-record': 1115, // 未使用，未验证
  'system': 1058,
  'users': 1060,  // 用户管理菜单ID
  'roles': 1065,
  'orgs': 1108,
  'api-keys': 1529,  // 密钥管理菜单ID
}

export const menuKeyMapping: Record<number, string> = Object.entries(menuIdMapping).reduce(
  (acc, [key, id]) => ({ ...acc, [id]: key }),
  {}
)

/**
 * 操作权限的 menuId 映射
 * 用于角色权限分配时将操作权限转换为后端 menuId
 * 
 * 重要：这些ID与 menuIdMapping 中的菜单ID不同！
 * - menuIdMapping['products'] = 1266  // 菜单节点ID
 * - actionIdMapping['products:view'] = 1069  // 查看操作ID
 * 
 * 在权限树中：
 * - 菜单节点（如"产品管理"）对应 menuIdMapping
 * - 操作节点（如"查看"、"新增"）对应 actionIdMapping
 */
export const actionIdMapping: Record<string, number> = {
  // 系统管理 id: 1058
  // 用户管理 id: 1060
  'users:view': 1120,  // 查看操作ID
  'users:add': 1117,
  'users:edit': 1119,
  'users:delete': 1118,
  'users:reset-password': 1125,
  'users:assign-role': 1517,
  
  // 角色管理 id: 1065
  'roles:view': 1124,
  'roles:add': 1121,
  'roles:edit': 1123,
  'roles:delete': 1122,
  'roles:assign-menu': 1217,
  'roles:assign-data': 1509,
  
  // 机构管理 id: 1108
  'orgs:view': 1116,
  'orgs:add': 1113,
  'orgs:edit': 1115,
  'orgs:delete': 1114,
  
  // 密钥管理 id: 1529
  'api-keys:view': 1530,
  'api-keys:add': 1531,
  'api-keys:edit': 1532,
  'api-keys:delete': 1533,
  
  // 产品配置（菜单ID: 1266）
  'products:view': 1267,
  'products:add': 1268,
  'products:edit': 1269,
  'products:delete': 1270,
  'products:config': 1355,
  'products:assign': 1516,
  'products:status': 1372,
  
  // 设备管理 id: 1402
  // 工业网关设备 id: 1468
  // DTU网关设备 id: 1441
  // 网关管理操作（DTU）
  'gateways-dtu:view': 1442,
  'gateways-dtu:add': 1443,
  'gateways-dtu:edit': 1444,
  'gateways-dtu:delete': 1445,
  'gateways-dtu:assign': 1527,
  // 子设备 id: 1446
  'devices-dtu:view': 1446,
  'devices-dtu:add': 1525,
  'devices-dtu:edit': 1514,
  'devices-dtu:delete': 1515,
  'devices-dtu:assign': 1524,
  
  // 设备分组 id: 1367
  'device-groups:view': 1368,
  'device-groups:add': 1369,
  'device-groups:edit': 1370,
  'device-groups:delete': 1371,
  'device-groups:assign': 1528,
  
  // 大屏管理 id: 1483
  'dashboards:view': 1520,
  'dashboards:add': 1521,
  'dashboards:edit': 1522,
  'dashboards:delete': 1523,
  
  // 事件规则 id: 1373
  // 事件源 id: 1379
  'alarm-event-source:view': 1380,
  'alarm-event-source:add': 1381,
  'alarm-event-source:edit': 1382,
  'alarm-event-source:delete': 1383,
  'alarm-event-source:switch': 1405, // 状态切换
  'alarm-event-source:assign': 1518, // 分配用户
  'alarm-event-source:config': 1401, // 未使用，已验证
  
  // 场景联动 id: 1384
  'alarm-scene-linkage:view': 1414,
  'alarm-scene-linkage:add': 1396,
  'alarm-scene-linkage:edit': 1397,
  'alarm-scene-linkage:delete': 1398,
  'alarm-scene-linkage:switch': 1400,
  'alarm-scene-linkage:assign': 1519, // 分配用户
  'alarm-scene-linkage:config': 1399, // 规则配置
  
  
  // 告警中心 id: 1385
  // 告警配置 id: 1391
  'alarm-config:view': 1093, // 未使用，未验证
  'alarm-config:add': 1158, // 未使用，未验证
  'alarm-config:edit': 1159, // 未使用，未验证
  'alarm-config:delete': 1160, // 未使用，未验证
  // 告警记录 id: 1386
  'alarm-records:view': 1387,
  'alarm-records:add': 1388, // 未使用，已验证
  'alarm-records:edit': 1389, // 未使用，已验证
  'alarm-records:delete': 1390, // 未使用，已验证
  // 告警消息 id: 1477
  
  // 消息配置操作
  'message-config:view': 1113, // 未使用，未验证
  'message-config:add': 1161, // 未使用，未验证
  'message-config:edit': 1162, // 未使用，未验证
  'message-config:delete': 1163, // 未使用，未验证
  
  // 送达目标操作
  'delivery-target:view': 1114, // 未使用，未验证
  'delivery-target:add': 1164, // 未使用，未验证
  'delivery-target:edit': 1165, // 未使用，未验证
  'delivery-target:delete': 1166, // 未使用，未验证
  
  // 送达记录操作 暂无
  'delivery-record:view': 1115, // 未使用，未验证
  'delivery-record:detail': 1167, // 未使用，未验证
  'delivery-record:export': 1168, // 未使用，未验证
}

export const actionKeyMapping: Record<number, string> = Object.entries(actionIdMapping).reduce(
  (acc, [key, id]) => ({ ...acc, [id]: key }),
  {}
)

// ========================================
// 权限判断函数
// ========================================

/**
 * 检查用户是否有指定菜单权限
 * 
 * 注意：当前逻辑基于 :view 操作权限判断菜单是否显示
 * - 如果用户有 xxx:view 权限，则显示对应菜单
 * - 这意味着"查看"权限同时控制：1) 菜单显示 2) 列表查看
 * 
 * TODO: 如果需要将菜单显示和操作权限分离，需要：
 * 1. 后端返回独立的菜单权限（如 iot:product:menu）
 * 2. 在 backendPermToFrontendKeyMap 中添加菜单权限映射
 * 3. 修改此函数逻辑，优先检查菜单权限，其次检查 :view 权限
 * 
 * @param menuKey 前端菜单 key，如 'users', 'roles'
 * @param authMap 权限映射表
 */
export function hasMenuPermission(menuKey: string, authMap: Record<string, boolean>): boolean {
  // 菜单显示基于 :view 操作权限
  const viewKey = `${menuKey}:view`
  const backendPerm = frontendKeyToBackendPermMap[viewKey]
  if (!backendPerm) {
    console.warn(`[hasMenuPermission] 未找到菜单 key '${menuKey}' 的权限映射（尝试: ${viewKey}）`)
    return false
  }
  return authMap[backendPerm] === true
}

/**
 * 检查用户是否有指定操作权限
 * @param action 前端操作 key，如 'users:add', 'roles:edit'
 * @param authMap 权限映射表
 */
export function hasActionPermission(action: string, authMap: Record<string, boolean>): boolean {
  // 查找对应的后端权限字符串
  const backendPerm = frontendKeyToBackendPermMap[action]
  if (!backendPerm) {
    console.warn(`[hasActionPermission] 未找到操作 key '${action}' 的权限映射`)
    return false
  }
  return authMap[backendPerm] === true
}

/**
 * 根据用户权限过滤菜单项
 * @param menuItems 菜单项数组
 * @param authMap 权限映射表
 */
export function filterMenusByPermission(menuItems: any[], authMap: Record<string, boolean>): any[] {
  // 使用 Set 记录已警告的菜单 key，避免重复警告
  const warnedKeys = new Set<string>()
  
  const filter = (items: any[]): any[] => {
    return items
      .map(item => {
        // 如果有子菜单，先递归过滤子菜单
        if (item.children && item.children.length > 0) {
          const filteredChildren = filter(item.children)
          // 如果过滤后还有子菜单，则保留父菜单
          if (filteredChildren.length > 0) {
            return {
              ...item,
              children: filteredChildren
            }
          }
          // 如果过滤后没有子菜单了，则不显示父菜单
          return null
        }
        
        // 叶子菜单：检查权限
        if (!item.key) {
          return item // 没有key，默认显示
        }
        
        // 检查菜单权限（菜单权限使用 :view 后缀）
        const viewKey = `${item.key}:view`
        const backendPerm = frontendKeyToBackendPermMap[viewKey]
        
        // 如果没有配置映射，默认显示（向后兼容）
        if (!backendPerm) {
          // 只在第一次警告时输出，避免重复警告
          if (!warnedKeys.has(item.key)) {
            console.warn(`[filterMenusByPermission] 未找到菜单 key '${item.key}' 的权限映射（尝试: ${viewKey}），默认显示`)
            warnedKeys.add(item.key)
          }
          return item
        }
        
        // 检查用户是否有该菜单的查看权限
        return authMap[backendPerm] === true ? item : null
      })
      .filter(item => item !== null) // 过滤掉null项
  }
  
  return filter(menuItems)
}

// ========================================
// 转换工具函数（用于 MenuPermissionModal）
// ========================================

/**
 * 将前端菜单 key 数组转换为后端 menuId 数组
 */
export function convertKeysToIds(keys: string[]): number[] {
  return keys
    .map(key => menuIdMapping[key])
    .filter(id => id !== undefined)
}

/**
 * 将后端 menuId 数组转换为前端菜单 key 数组
 */
export function convertIdsToKeys(ids: number[]): string[] {
  const keySet = new Set<string>()

  ids.forEach(id => {
    const actionKey = actionKeyMapping[id]
    if (actionKey) {
      keySet.add(actionKey)
      return
    }

    const menuKey = menuKeyMapping[id]
    if (menuKey && !forcedLeafMenuKeys.has(menuKey)) {
      keySet.add(menuKey)
    }
  })

  return Array.from(keySet)
}

/**
 * 将前端 key（菜单+操作）数组转换为后端 menuId 数组
 * 支持菜单key和操作key的混合转换
 */
export function convertKeysToMenuIds(keys: string[]): number[] {
  return keys
    .map(key => menuIdMapping[key] || actionIdMapping[key])
    .filter(id => id !== undefined)
}

/**
 * 将后端权限字符串数组转换为 authMap
 */
export function convertPermissionsToAuthMap(permissions: string[]): Record<string, boolean> {
  const authMap: Record<string, boolean> = {}
  permissions.forEach(perm => {
    authMap[perm] = true
  })
  return authMap
}

// ========================================
// 菜单操作权限配置（用于权限分配树）
// ========================================

/**
 * 每个菜单对应的操作权限列表
 * 用于在权限分配弹窗中展示完整的权限树
 * 
 * 注意：这里的操作权限必须在 actionIdMapping 中存在对应的 ID
 */
export const menuActionsMap: Record<string, Array<{ key: string; label: string }>> = {
  'users': [
    { key: 'users:view', label: '查看' },
    { key: 'users:add', label: '新增' },
    { key: 'users:edit', label: '编辑' },
    { key: 'users:delete', label: '删除' },
    { key: 'users:reset-password', label: '重置密码' },
    { key: 'users:assign-role', label: '分配角色' },
  ],
  'roles': [
    { key: 'roles:view', label: '查看' },
    { key: 'roles:add', label: '新增' },
    { key: 'roles:edit', label: '编辑' },
    { key: 'roles:delete', label: '删除' },
    { key: 'roles:assign-menu', label: '分配菜单' },
    { key: 'roles:assign-data', label: '分配数据' },
  ],
  'orgs': [
    { key: 'orgs:view', label: '查看' },
    { key: 'orgs:add', label: '新增' },
    { key: 'orgs:edit', label: '编辑' },
    { key: 'orgs:delete', label: '删除' },
  ],
  'api-keys': [
    { key: 'api-keys:view', label: '查询' },
    { key: 'api-keys:add', label: '新增' },
    { key: 'api-keys:edit', label: '修改' },
    { key: 'api-keys:delete', label: '删除' },
  ],
  'products': [
    { key: 'products:view', label: '查看' },
    { key: 'products:add', label: '新增' },
    { key: 'products:edit', label: '编辑' },
    { key: 'products:delete', label: '删除' },
    { key: 'products:config', label: '配置物模型' },
    { key: 'products:assign', label: '分配用户' },
    { key: 'products:status', label: '启用/停用' },
  ],
  'devices': [
    { key: 'devices-dtu:view', label: '查看' },
    { key: 'devices-dtu:add', label: '新增' },
    { key: 'devices-dtu:edit', label: '编辑' },
    { key: 'devices-dtu:delete', label: '删除' },
    { key: 'devices-dtu:assign', label: '分配用户' },
  ],
  'devices-dtu': [
    { key: 'devices-dtu:view', label: '查看' },
    { key: 'devices-dtu:add', label: '新增' },
    { key: 'devices-dtu:edit', label: '编辑' },
    { key: 'devices-dtu:delete', label: '删除' },
    { key: 'devices-dtu:assign', label: '分配用户' },
  ],
  'gateways': [
    { key: 'gateways-dtu:view', label: '查看' },
    { key: 'gateways-dtu:add', label: '新增' },
    { key: 'gateways-dtu:edit', label: '编辑' },
    { key: 'gateways-dtu:delete', label: '删除' },
    { key: 'gateways-dtu:assign', label: '分配用户' },
  ],
  'device-groups': [
    { key: 'device-groups:view', label: '查看' },
    { key: 'device-groups:add', label: '新增' },
    { key: 'device-groups:edit', label: '编辑' },
    { key: 'device-groups:delete', label: '删除' },
    { key: 'device-groups:assign', label: '分配用户' },
  ],
  'dashboards': [
    { key: 'dashboards:view', label: '查看' },
    { key: 'dashboards:add', label: '新增' },
    { key: 'dashboards:edit', label: '编辑' },
    { key: 'dashboards:delete', label: '删除' },
  ],
  'alarm-config': [
    { key: 'alarm-config:view', label: '查看' },
    { key: 'alarm-config:add', label: '新增' },
    { key: 'alarm-config:edit', label: '编辑' },
    { key: 'alarm-config:delete', label: '删除' },
  ],
  'message-config': [
    { key: 'message-config:view', label: '查看' },
    { key: 'message-config:add', label: '新增' },
    { key: 'message-config:edit', label: '编辑' },
    { key: 'message-config:delete', label: '删除' },
  ],
  'delivery-target': [
    { key: 'delivery-target:view', label: '查看' },
    { key: 'delivery-target:add', label: '新增' },
    { key: 'delivery-target:edit', label: '编辑' },
    { key: 'delivery-target:delete', label: '删除' },
  ],
  'delivery-record': [
    { key: 'delivery-record:view', label: '查看' },
    { key: 'delivery-record:detail', label: '查看详情' },
    { key: 'delivery-record:export', label: '导出' },
  ],
  'alarm-event-source': [
    { key: 'alarm-event-source:view', label: '查看' },
    { key: 'alarm-event-source:add', label: '新增' },
    { key: 'alarm-event-source:edit', label: '编辑' },
    { key: 'alarm-event-source:delete', label: '删除' },
    { key: 'alarm-event-source:switch', label: '启用/停用' },
    { key: 'alarm-event-source:assign', label: '分配用户' },
  ],
  'alarm-scene-linkage': [
    { key: 'alarm-scene-linkage:view', label: '查看' },
    { key: 'alarm-scene-linkage:add', label: '新增' },
    { key: 'alarm-scene-linkage:edit', label: '编辑' },
    { key: 'alarm-scene-linkage:delete', label: '删除' },
    { key: 'alarm-scene-linkage:switch', label: '启用/停用' },
    { key: 'alarm-scene-linkage:assign', label: '分配用户' },
    { key: 'alarm-scene-linkage:config', label: '配置联动规则' },
  ],
  'alarm-records': [
    { key: 'alarm-records:view', label: '查看' },
  ],
}
