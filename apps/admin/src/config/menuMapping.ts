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
  // ==== 菜单权限 ====
  
  // 系统管理
  'core:admin:view': 'users',
  'core:role:view': 'roles',
  'core:org:view': 'orgs',
  'core:post:view': 'posts',
  'core:menu:view': 'menus',
  
  // IoT管理
  'iot:product:view': 'products',
  'iot:device:view': 'devices',
  'iot:dtu:child': 'devices-dtu',
  'iot:mqtt:device:view': 'devices-mqtt',
  'iot:modbus:device:view': 'devices-modbus',
  'iot:plc:device:view': 'devices-plc',
  'iot:gateway:view': 'gateways',
  'iot:dtu:view': 'gateways-dtu',
  'iot:mqtt:view': 'gateways-mqtt',
  'iot:modbus:view': 'gateways-modbus',
  'iot:plc:view': 'gateways-plc',
  'iot:deviceGroup:view': 'device-groups',
  'iot:protocol:view': 'protocols',
  'iot:dashboard:view': 'dashboards',
  
  // 告警管理
  'iot:eventSource:view': 'alarm-config',
  'iot:warnRecord:view': 'alarm-record',
  
  // 告警送达
  'iot:warnConfig:view': 'message-config',
  'iot:messageTemplate:view': 'delivery-target',
  'iot:deliveryRecord:view': 'delivery-record',
  
  // ==== 操作权限 ====
  
  // 用户管理
  'core:admin:add': 'users:add',
  'core:admin:edit': 'users:edit',
  'core:admin:del': 'users:delete',
  'core:admin:import': 'users:import',
  'core:admin:export': 'users:export',
  'core:admin:pwd': 'users:reset-password',
  'core:admin:assignRole': 'users:assign-role',
  
  // 角色管理
  'core:role:add': 'roles:add',
  'core:role:edit': 'roles:edit',
  'core:role:del': 'roles:delete',
  'core:role:assignMenu': 'roles:assign-menu',
  'core:role:assignData': 'roles:assign-data',
  
  // 机构管理
  'core:org:add': 'orgs:add',
  'core:org:edit': 'orgs:edit',
  'core:org:del': 'orgs:delete',
  
  // 产品管理
  'iot:product:add': 'products:add',
  'iot:product:edit': 'products:edit',
  'iot:product:del': 'products:delete',
  'iot:product:model': 'products:config',
  'iot:product:switch': 'products:status',
  'iot:product:assign': 'products:assign',
  
  // 设备管理
  'iot:device:add': 'devices:add',
  'iot:device:edit': 'devices:edit',
  'iot:device:del': 'devices:delete',
  'iot:device:control': 'devices:control',
  
  // 网关管理
  'iot:gateway:add': 'gateways:add',
  'iot:gateway:edit': 'gateways:edit',
  'iot:gateway:del': 'gateways:delete',
  'iot:gateway:switch': 'gateways:switch',
  
  // 设备分组
  'iot:deviceGroup:add': 'device-groups:add',
  'iot:deviceGroup:edit': 'device-groups:edit',
  'iot:deviceGroup:del': 'device-groups:delete',
  
  // 告警配置
  'iot:alarm:add': 'alarm-config:add',
  'iot:alarm:edit': 'alarm-config:edit',
  'iot:alarm:del': 'alarm-config:delete',
  
  // 消息配置
  'iot:warnConfig:add': 'message-config:add',
  'iot:warnConfig:edit': 'message-config:edit',
  'iot:warnConfig:del': 'message-config:delete',
  
  // 送达目标
  'iot:messageTemplate:add': 'delivery-target:add',
  'iot:messageTemplate:edit': 'delivery-target:edit',
  'iot:messageTemplate:del': 'delivery-target:delete',
  
  // 送达记录操作权限
  'iot:deliveryRecord:export': 'delivery-record:export',
  'iot:deliveryRecord:detail': 'delivery-record:detail',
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
 * 仅用于 MenuPermissionModal 组件中的菜单选择
 * TODO: 后续考虑移除此映射，直接使用后端的菜单树
 */
export const menuIdMapping: Record<string, number> = {
  'dashboard': 1060,
  'iot': 1066,
  'products': 1069,
  'gateways': 1070,
  'device-groups': 1071,
  'devices': 1072,
  'monitor': 1090,
  'alarm': 1092,
  'alarm-config': 1093,
  'alarm-record': 1094,
  'delivery': 1108,
  'message-config': 1113,
  'delivery-target': 1114,
  'delivery-record': 1115,
  'system': 1116,
  'users': 1117,
  'roles': 1118,
  'orgs': 1119,
  'configs': 1120,
  'video': 1121,
  'video-monitor': 1122,
  'cameras': 1123,
}

export const menuKeyMapping: Record<number, string> = Object.entries(menuIdMapping).reduce(
  (acc, [key, id]) => ({ ...acc, [id]: key }),
  {}
)

/**
 * 操作权限的 menuId 映射
 * 用于角色权限分配时将操作权限转换为后端 menuId
 */
export const actionIdMapping: Record<string, number> = {
  // 用户管理操作
  'users:add': 1124,
  'users:edit': 1119,
  'users:delete': 1126,
  'users:import': 1128,
  'users:export': 1129,
  'users:reset-password': 1125,
  'users:assign-role': 1503,
  
  // 角色管理操作
  'roles:add': 1132,
  'roles:edit': 1133,
  'roles:delete': 1134,
  'roles:assign-menu': 1136,
  'roles:assign-data': 1137,
  
  // 机构管理操作
  'orgs:add': 1138,
  'orgs:edit': 1139,
  'orgs:delete': 1140,
  
  // 产品管理操作
  'products:add': 1142,
  'products:edit': 1143,
  'products:delete': 1144,
  'products:config': 1145,
  'products:assign': 1516,
  'products:status': 1149,
  
  // 设备管理操作
  'devices:add': 1146,
  'devices:edit': 1147,
  'devices:delete': 1148,
  'devices:control': 1150,
  
  // 网关管理操作
  'gateways:add': 1151,
  'gateways:edit': 1152,
  'gateways:delete': 1153,
  'gateways:switch': 1154,
  
  // 设备分组操作
  'device-groups:add': 1155,
  'device-groups:edit': 1156,
  'device-groups:delete': 1157,
  
  // 告警配置操作
  'alarm-config:add': 1158,
  'alarm-config:edit': 1159,
  'alarm-config:delete': 1160,
  
  // 消息配置操作
  'message-config:add': 1161,
  'message-config:edit': 1162,
  'message-config:delete': 1163,
  
  // 送达目标操作
  'delivery-target:add': 1164,
  'delivery-target:edit': 1165,
  'delivery-target:delete': 1166,
  
  // 送达记录操作
  'delivery-record:detail': 1167,
  'delivery-record:export': 1168,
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
 * @param menuKey 前端菜单 key，如 'users', 'roles'
 * @param authMap 权限映射表
 */
export function hasMenuPermission(menuKey: string, authMap: Record<string, boolean>): boolean {
  // 查找对应的后端权限字符串
  const backendPerm = frontendKeyToBackendPermMap[menuKey]
  if (!backendPerm) {
    console.warn(`[hasMenuPermission] 未找到菜单 key '${menuKey}' 的权限映射`)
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
  return menuItems
    .filter(item => {
      // 如果没有 key，默认显示
      if (!item.key) {
        return true
      }
      
      // 如果没有配置映射，默认显示（向后兼容）
      if (!frontendKeyToBackendPermMap[item.key]) {
        return true
      }
      
      // 检查菜单权限
      return hasMenuPermission(item.key, authMap)
    })
    .map(item => {
      // 递归过滤子菜单
      if (item.children) {
        return {
          ...item,
          children: filterMenusByPermission(item.children, authMap)
        }
      }
      return item
    })
    // 过滤掉没有子菜单的父菜单
    .filter(item => !item.children || item.children.length > 0)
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
  return ids
    .map(id => menuKeyMapping[id] || actionKeyMapping[id])
    .filter(key => key !== undefined)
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
 */
export const menuActionsMap: Record<string, Array<{ key: string; label: string }>> = {
  'users': [
    { key: 'users:add', label: '新增' },
    { key: 'users:edit', label: '编辑' },
    { key: 'users:delete', label: '删除' },
    { key: 'users:import', label: '导入' },
    { key: 'users:export', label: '导出' },
    { key: 'users:reset-password', label: '重置密码' },
    { key: 'users:assign-role', label: '分配角色' },
  ],
  'roles': [
    { key: 'roles:add', label: '新增' },
    { key: 'roles:edit', label: '编辑' },
    { key: 'roles:delete', label: '删除' },
    { key: 'roles:assign-menu', label: '分配菜单' },
    { key: 'roles:assign-data', label: '分配数据' },
  ],
  'orgs': [
    { key: 'orgs:add', label: '新增' },
    { key: 'orgs:edit', label: '编辑' },
    { key: 'orgs:delete', label: '删除' },
  ],
  'products': [
    { key: 'products:add', label: '新增' },
    { key: 'products:edit', label: '编辑' },
    { key: 'products:delete', label: '删除' },
    { key: 'products:config', label: '配置物模型' },
    { key: 'products:assign', label: '分配用户' },
    { key: 'products:status', label: '启用/停用' },
  ],
  'devices': [
    { key: 'devices:add', label: '新增' },
    { key: 'devices:edit', label: '编辑' },
    { key: 'devices:delete', label: '删除' },
    { key: 'devices:control', label: '控制' },
  ],
  'gateways': [
    { key: 'gateways:add', label: '新增' },
    { key: 'gateways:edit', label: '编辑' },
    { key: 'gateways:delete', label: '删除' },
    { key: 'gateways:switch', label: '启停' },
  ],
  'device-groups': [
    { key: 'device-groups:add', label: '新增' },
    { key: 'device-groups:edit', label: '编辑' },
    { key: 'device-groups:delete', label: '删除' },
  ],
  'alarm-config': [
    { key: 'alarm-config:add', label: '新增' },
    { key: 'alarm-config:edit', label: '编辑' },
    { key: 'alarm-config:delete', label: '删除' },
  ],
  'message-config': [
    { key: 'message-config:add', label: '新增' },
    { key: 'message-config:edit', label: '编辑' },
    { key: 'message-config:delete', label: '删除' },
  ],
  'delivery-target': [
    { key: 'delivery-target:add', label: '新增' },
    { key: 'delivery-target:edit', label: '编辑' },
    { key: 'delivery-target:delete', label: '删除' },
  ],
  'delivery-record': [
    { key: 'delivery-record:detail', label: '查看详情' },
    { key: 'delivery-record:export', label: '导出' },
  ],
}
