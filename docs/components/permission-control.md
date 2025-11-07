# 权限控制组件

## 概述

WOAT 提供了完整的权限控制组件，支持菜单权限和操作权限的细粒度控制。

## 组件列表

- [PermissionButton](#permissionbutton) - 权限控制按钮
- [PermissionWrapper](#permissionwrapper) - 权限控制容器
- [usePagePermissions](#usepagepermissions) - 页面权限 Hook

## PermissionButton

### 概述

带权限控制的按钮组件，根据用户权限自动显示/隐藏或禁用按钮。

### 基础用法

```typescript
import { PermissionButton } from '@/components/PermissionButton'

function UserListPage() {
  return (
    <div>
      <PermissionButton permission="users:add" type="primary">
        新增用户
      </PermissionButton>

      <PermissionButton permission="users:export">
        导出数据
      </PermissionButton>
    </div>
  )
}
```

### API

| 属性 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| `permission` | `string \| string[]` | ✅ | - | 权限标识 |
| `requireAll` | `boolean` | ❌ | `false` | 多个权限时是否全部满足 |
| `showDisabled` | `boolean` | ❌ | `false` | 无权限时是否显示禁用状态 |
| `fallback` | `ReactNode` | ❌ | `null` | 无权限时的替代内容 |
| ...其他 | `ButtonProps` | - | - | Ant Design Button 的所有属性 |

### 使用场景

#### 1. 单个权限

```typescript
<PermissionButton permission="users:delete" danger>
  删除
</PermissionButton>
```

#### 2. 多个权限（任一满足）

```typescript
<PermissionButton
  permission={['users:add', 'users:edit']}
  requireAll={false}  // 默认值
>
  操作
</PermissionButton>
```

#### 3. 多个权限（全部满足）

```typescript
<PermissionButton
  permission={['users:edit', 'users:sensitive']}
  requireAll={true}
>
  编辑敏感信息
</PermissionButton>
```

#### 4. 显示禁用状态

```typescript
<PermissionButton
  permission="users:delete"
  showDisabled={true}  // 无权限时显示禁用按钮
  danger
>
  删除
</PermissionButton>
```

#### 5. 自定义回退内容

```typescript
<PermissionButton
  permission="users:add"
  fallback={<Tooltip title="无权限">...</Tooltip>}
>
  新增用户
</PermissionButton>
```

## PermissionWrapper

### 概述

通用的权限控制容器，可以包裹任意内容，根据权限显示或隐藏。

### 基础用法

```typescript
import { PermissionWrapper } from '@/components/PermissionButton'

function UserDetailPanel() {
  return (
    <div>
      <PermissionWrapper permissions="users:view">
        <UserBasicInfo />
      </PermissionWrapper>

      <PermissionWrapper permissions="users:edit">
        <UserEditForm />
      </PermissionWrapper>
    </div>
  )
}
```

### API

| 属性 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| `permissions` | `string \| string[]` | ✅ | - | 权限标识 |
| `requireAll` | `boolean` | ❌ | `false` | 多个权限时是否全部满足 |
| `fallback` | `ReactNode` | ❌ | `null` | 无权限时的替代内容 |
| `children` | `ReactNode` | ✅ | - | 子元素 |

### 使用场景

#### 1. 控制表单区域

```typescript
<PermissionWrapper permissions="users:edit">
  <Form>
    <Form.Item label="姓名">
      <Input />
    </Form.Item>
  </Form>
</PermissionWrapper>
```

#### 2. 控制操作按钮组

```typescript
<PermissionWrapper
  permissions={['users:edit', 'users:delete']}
  requireAll={false}  // 任一权限满足
>
  <Space>
    <Button>编辑</Button>
    <Button danger>删除</Button>
  </Space>
</PermissionWrapper>
```

#### 3. 与 Popconfirm 配合

```typescript
<PermissionWrapper permissions="users:delete">
  <Popconfirm
    title="确定要删除吗？"
    onConfirm={handleDelete}
  >
    <Button danger>删除</Button>
  </Popconfirm>
</PermissionWrapper>
```

#### 4. 控制数据展示

```typescript
<PermissionWrapper
  permissions="users:viewSensitive"
  fallback={<span>***</span>}
>
  <span>{user.phone}</span>
</PermissionWrapper>
```

## usePagePermissions

### 概述

根据当前页面路径自动获取相关权限的 Hook。

### 基础用法

```typescript
import { usePagePermissions } from '@/hooks/usePagePermissions'

function UserListPage() {
  const {
    canAdd,
    canEdit,
    canDelete,
    canExport,
    canImport
  } = usePagePermissions()

  return (
    <div>
      {canAdd && <Button>新增</Button>}
      {canExport && <Button>导出</Button>}
      {/* ... */}
    </div>
  )
}
```

### 返回值

| 属性 | 类型 | 说明 |
|------|------|------|
| `canView` | `boolean` | 查看权限 |
| `canAdd` | `boolean` | 新增权限 |
| `canEdit` | `boolean` | 编辑权限 |
| `canDelete` | `boolean` | 删除权限 |
| `canExport` | `boolean` | 导出权限 |
| `canImport` | `boolean` | 导入权限 |
| `canSwitch` | `boolean` | 启用/停用权限 |
| `canConfig` | `boolean` | 配置权限 |
| `canAssignUser` | `boolean` | 分配用户权限 |
| `canResetPassword` | `boolean` | 重置密码权限 |
| `canControl` | `boolean` | 控制权限（设备控制） |

### 路径映射

```typescript
// 自动根据路径映射到资源名称
const resourceMap = {
  '/system/users': 'users',
  '/system/roles': 'roles',
  '/system/orgs': 'orgs',
  '/iot/products': 'products',
  '/iot/devices': 'devices',
  '/iot/gateways': 'gateways',
  '/iot/device-groups': 'device-groups',
  '/alarm/event-source': 'alarm-event-source',
  '/alarm/scene-linkage': 'alarm-scene-linkage',
  '/alarm/records': 'alarm-records',
}
```

### 使用场景

#### 1. 条件渲染按钮

```typescript
function ProductListPage() {
  const { canAdd, canEdit, canDelete, canConfig } = usePagePermissions()

  return (
    <div>
      <Space>
        {canAdd && <Button type="primary">新增产品</Button>}
        {canConfig && <Button>配置物模型</Button>}
      </Space>
      {/* ... */}
    </div>
  )
}
```

#### 2. 条件启用功能

```typescript
function DeviceListPage() {
  const { canControl, canEdit } = usePagePermissions()

  const handleControl = () => {
    if (!canControl) {
      message.error('无设备控制权限')
      return
    }
    // 执行控制操作
  }

  return (
    <Button
      onClick={handleControl}
      disabled={!canControl}
    >
      设备控制
    </Button>
  )
}
```

#### 3. 表格列配置

```typescript
function UserListPage() {
  const { canEdit, canDelete, canResetPassword } = usePagePermissions()

  const columns = [
    // ...其他列
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space>
          {canEdit && <a>编辑</a>}
          {canResetPassword && <a>重置密码</a>}
          {canDelete && <a>删除</a>}
        </Space>
      )
    }
  ]

  return <Table columns={columns} />
}
```

## 权限配置

### 权限映射配置

```typescript
// apps/admin/src/config/menuMapping.ts

// 操作权限映射
export const actionIdMapping: Record<string, number> = {
  // 用户管理
  'users:view': 1069,
  'users:add': 1124,
  'users:edit': 1125,
  'users:delete': 1126,
  'users:resetPassword': 1127,
  
  // 产品管理
  'products:view': 1069,
  'products:add': 1142,
  'products:edit': 1143,
  'products:delete': 1144,
  'products:config': 1145,
  'products:switch': 1146,
  
  // ...更多权限
}

// 菜单操作映射
export const menuActionsMap: Record<string, MenuAction[]> = {
  'users': [
    { key: 'users:view', label: '查看' },
    { key: 'users:add', label: '新增' },
    { key: 'users:edit', label: '编辑' },
    { key: 'users:delete', label: '删除' },
    { key: 'users:resetPassword', label: '重置密码' },
  ],
  // ...更多配置
}
```

## 最佳实践

### 1. 权限标识命名规范

```typescript
// ✅ 推荐：资源:操作
'users:add'
'users:edit'
'products:config'

// ❌ 不推荐：不规范的命名
'add-user'
'editProduct'
'CONFIG'
```

### 2. 组件选择

```typescript
// ✅ 按钮使用 PermissionButton
<PermissionButton permission="users:add">
  新增
</PermissionButton>

// ✅ 区域使用 PermissionWrapper
<PermissionWrapper permissions="users:view">
  <UserInfo />
</PermissionWrapper>

// ✅ 页面级权限使用 usePagePermissions
const { canAdd } = usePagePermissions()
```

### 3. 性能优化

```typescript
// ✅ 使用 useMemo 缓存权限检查结果
const canOperate = useMemo(() => {
  return permissionService.hasAll('users:edit', 'users:delete')
}, [user?.permissions])

// ✅ 使用 usePagePermissions 批量获取
const permissions = usePagePermissions()
// 而不是多次调用 permissionService.has()
```

### 4. 后端校验

```typescript
// ⚠️ 前端权限仅用于 UI 控制
// ✅ 后端必须进行权限校验
const handleDelete = async (id: number) => {
  try {
    // 前端检查（UI 优化）
    if (!permissionService.has('users:delete')) {
      message.error('无删除权限')
      return
    }
    
    // 后端会再次检查权限
    await userApi.delete(id)
    message.success('删除成功')
  } catch (error) {
    // 后端权限检查失败会返回 403
    message.error(error.message)
  }
}
```

## 调试

### 查看当前权限

```typescript
// 在浏览器控制台
import { permissionService } from '@woat/shared'

// 查看所有权限
console.log(permissionService.getPermissions())

// 检查特定权限
console.log('是否有删除权限:', permissionService.has('users:delete'))
```

### 临时授予权限（开发环境）

```typescript
// ⚠️ 仅用于开发调试
import { permissionService } from '@woat/shared'

// 临时添加权限
permissionService.setPermissions([
  ...permissionService.getPermissions(),
  'users:delete',
  'users:edit'
])
```

## 故障排除

### 问题 1：按钮不显示

**可能原因**：
- 用户没有对应权限
- 权限标识配置错误

**解决方法**：
```typescript
// 1. 检查权限标识是否正确
<PermissionButton permission="users:add">  // 确认拼写

// 2. 查看用户权限列表
console.log(useAuthStore.getState().user?.permissions)

// 3. 检查权限映射配置
// apps/admin/src/config/menuMapping.ts
```

### 问题 2：所有按钮都显示

**可能原因**：
- 用户没有 menuIds 数据（向后兼容模式）
- 权限服务未初始化

**解决方法**：
```typescript
// 确保权限已加载
useEffect(() => {
  const init = async () => {
    const permissions = await authApi.getPermissions()
    permissionService.setPermissions(permissions)
  }
  init()
}, [])
```

### 问题 3：权限检查不准确

**可能原因**：
- 前后端权限映射不一致
- 权限数据未更新

**解决方法**：
```typescript
// 1. 检查权限映射配置
// backendPermToFrontendKeyMap

// 2. 刷新权限数据
await authApi.getPermissions()

// 3. 清除缓存重新登录
```

## 相关文档

- [认证与权限系统](../architecture/auth-permission.md)
- [菜单权限实现](../../archived/菜单权限实现文档.md)
- [权限系统完善总结](../../archived/权限系统完善总结.md)

---

**组件位置**: 
- `apps/admin/src/components/PermissionButton`
- `apps/admin/src/hooks/usePagePermissions.ts`

