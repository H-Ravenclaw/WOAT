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
  'iot:gateway:view': 'gateways',
  'iot:deviceGroup:view': 'device-groups',
  'iot:protocol:view': 'protocols',
  
  // 告警管理
  'iot:alarm:view': 'alarm-config',
  'iot:alarmRecord:view': 'alarm-record',
  
  // 告警送达
  'iot:message:view': 'message-config',
  'iot:deliveryTarget:view': 'delivery-target',
  'iot:deliveryRecord:view': 'delivery-record',
  
  // ==== 操作权限 ====
  
  // 用户管理
  'core:admin:add': 'users:add',
  'core:admin:edit': 'users:edit',
  'core:admin:del': 'users:delete',
  'core:admin:import': 'users:import',
  'core:admin:export': 'users:export',
  'core:admin:resetPwd': 'users:reset-password',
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
    .map(id => menuKeyMapping[id])
    .filter(key => key !== undefined)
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
