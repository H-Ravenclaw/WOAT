# AdminPageWrapper 组件使用指南

## 概述

`AdminPageWrapper` 是一个为 Admin 应用页面提供统一科技感背景和布局的包装组件。它提供了：

- ✅ 电路板网格背景动画
- ✅ 粒子流动效果
- ✅ 透明搜索区域和表格背景
- ✅ 全息投影边框效果
- ✅ 统一的页面标题样式
- ✅ 响应式设计

## 快速开始

### 基础用法

```typescript
import { AdminPageWrapper } from '@woat/shared'

function UserListPage() {
  return (
    <AdminPageWrapper
      title="用户管理"
      description="管理系统用户账号和权限"
    >
      {/* 页面内容 */}
      <YourPageContent />
    </AdminPageWrapper>
  )
}
```

### 与 SmartCrudPage 配合使用

```typescript
import { AdminPageWrapper, SmartCrudPage } from '@woat/shared'
import type { User } from '@woat/shared'

function UserListPage() {
  return (
    <AdminPageWrapper
      title="用户管理"
      description="管理系统用户账号和权限"
    >
      <SmartCrudPage<User>
        title=""  // 标题已在 AdminPageWrapper 中显示
        endpoint="/core/admin"
        columns={columns}
        searchFields={searchFields}
        formFields={formFields}
      />
    </AdminPageWrapper>
  )
}
```

## API

### Props

| 属性 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| `children` | `ReactNode` | ✅ | - | 页面内容 |
| `title` | `string` | ❌ | - | 页面标题 |
| `description` | `string` | ❌ | - | 页面描述 |
| `showBackgroundAnimation` | `boolean` | ❌ | `true` | 是否显示背景动画 |
| `className` | `string` | ❌ | - | 自定义类名 |

## 使用场景

### 1. CRUD 页面

```typescript
function ProductListPage() {
  return (
    <AdminPageWrapper
      title="产品管理"
      description="IoT 产品定义和物模型配置"
    >
      <SmartCrudPage<Product>
        endpoint="/iot/product"
        columns={columns}
        formFields={formFields}
      />
    </AdminPageWrapper>
  )
}
```

### 2. 仪表盘页面

```typescript
function DashboardPage() {
  return (
    <AdminPageWrapper
      title="数据概览"
      description="系统运行状态和关键指标"
    >
      <Row gutter={[16, 16]}>
        <Col span={6}>
          <StatisticCard title="设备总数" value={1234} />
        </Col>
        {/* 更多统计卡片 */}
      </Row>
      <div style={{ marginTop: 24 }}>
        <DataChart />
      </div>
    </AdminPageWrapper>
  )
}
```

### 3. 自定义布局页面

```typescript
function CustomPage() {
  return (
    <AdminPageWrapper>
      <div className="custom-layout">
        {/* 完全自定义的布局 */}
      </div>
    </AdminPageWrapper>
  )
}
```

### 4. 禁用背景动画

对于性能敏感或内容复杂的页面：

```typescript
function ComplexPage() {
  return (
    <AdminPageWrapper
      title="复杂表单"
      showBackgroundAnimation={false}  // 禁用动画
    >
      <ComplexForm />
    </AdminPageWrapper>
  )
}
```

## 视觉效果

### 包含的效果

1. **电路板网格背景**
   - 动态网格线动画
   - 蓝色科技感主题
   - GPU 加速渲染

2. **粒子流动效果**
   - 数据流动画
   - 随机运动路径
   - 可配置的粒子数量

3. **透明搜索区域**
   - 毛玻璃效果
   - 可透过背景看到动画
   - 渐变边框

4. **透明表格背景**
   - 半透明表格卡片
   - 行悬停效果
   - 全息投影边框

5. **科技感标题**
   - 渐变文字
   - 装饰图标
   - 响应式字体大小

### 响应式优化

```scss
// 移动端自动优化
@include mobile {
  // 减少动画复杂度
  // 调整间距
  // 简化背景效果
}
```

## 最佳实践

### 1. 标题使用

```typescript
// ✅ 推荐：在 AdminPageWrapper 中设置标题
<AdminPageWrapper title="用户管理">
  <SmartCrudPage title="" />  // 不重复设置
</AdminPageWrapper>

// ❌ 不推荐：重复设置标题
<AdminPageWrapper title="用户管理">
  <SmartCrudPage title="用户管理" />
</AdminPageWrapper>
```

### 2. 描述信息

```typescript
// ✅ 提供清晰的功能描述
<AdminPageWrapper
  title="告警记录"
  description="查看和处理系统告警信息"
>
  {/* ... */}
</AdminPageWrapper>
```

### 3. 性能考虑

```typescript
// ✅ 复杂页面可禁用动画
<AdminPageWrapper showBackgroundAnimation={false}>
  <ComplexDataVisualization />
</AdminPageWrapper>

// ✅ 简单页面保留动画
<AdminPageWrapper>
  <SimpleList />
</AdminPageWrapper>
```

### 4. 样式覆盖

```typescript
// ✅ 使用 className 添加自定义样式
<AdminPageWrapper
  title="自定义页面"
  className="custom-admin-page"
>
  {/* ... */}
</AdminPageWrapper>
```

```scss
// custom-styles.scss
.custom-admin-page {
  // 自定义样式
  .page-content {
    padding: 32px;
  }
}
```

## 迁移指南

### 从普通页面迁移

#### 迁移前

```typescript
function UserListPage() {
  return (
    <div>
      <h1>用户管理</h1>
      <SmartCrudPage<User>
        endpoint="/core/admin"
        columns={columns}
      />
    </div>
  )
}
```

#### 迁移后

```typescript
function UserListPage() {
  return (
    <AdminPageWrapper
      title="用户管理"
      description="管理系统用户账号和权限"
    >
      <SmartCrudPage<User>
        title=""  // 移除重复标题
        endpoint="/core/admin"
        columns={columns}
      />
    </AdminPageWrapper>
  )
}
```

### 从自定义容器迁移

#### 迁移前

```typescript
function RoleListPage() {
  return (
    <div className="tech-role-crud-page">
      <div className="circuit-board-overlay"></div>
      <div className="data-stream-lines"></div>
      <SmartCrudPage<Role>
        endpoint="/core/role"
        columns={columns}
      />
    </div>
  )
}
```

#### 迁移后

```typescript
function RoleListPage() {
  return (
    <AdminPageWrapper
      title="角色管理"
      description="管理系统角色和权限配置"
    >
      <SmartCrudPage<Role>
        title=""
        endpoint="/core/role"
        columns={columns}
      />
    </AdminPageWrapper>
  )
}
```

## 故障排除

### 问题 1：背景不显示

**症状**：页面没有科技感背景动画

**可能原因**：
- `showBackgroundAnimation` 设置为 `false`
- 被其他样式覆盖

**解决方法**：
```typescript
// 确保启用动画
<AdminPageWrapper showBackgroundAnimation={true}>
  {/* ... */}
</AdminPageWrapper>

// 检查是否有样式冲突
// 使用浏览器开发者工具检查元素样式
```

### 问题 2：性能问题

**症状**：页面卡顿或动画不流畅

**解决方法**：
```typescript
// 禁用背景动画
<AdminPageWrapper showBackgroundAnimation={false}>
  {/* ... */}
</AdminPageWrapper>
```

### 问题 3：标题重复

**症状**：页面显示两个标题

**解决方法**：
```typescript
// 移除 SmartCrudPage 的 title
<AdminPageWrapper title="用户管理">
  <SmartCrudPage title="" />  // 设置为空字符串
</AdminPageWrapper>
```

## 相关组件

- [SmartCrudPage](./smart-crud-page.md) - CRUD 页面组件
- [PermissionButton](./permission-control.md) - 权限控制按钮

## 相关文档

- [科技感样式迁移指南](../../archived/Admin-科技感样式迁移指南.md)
- [SASS 样式指南](../../packages/shared/SASS-GUIDE.md)

---

**组件位置**: `packages/shared/src/components/AdminPageWrapper`

