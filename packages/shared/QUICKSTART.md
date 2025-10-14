# @woat/shared 快速开始

5 分钟上手 WOAT 共享库。

---

## 📦 导入模块

### TypeScript 模块

```typescript
// 导入 Hooks
import { useSmartCrud, useDict } from '@woat/shared'

// 导入 API
import { userApi, deviceApi } from '@woat/shared'

// 导入服务
import { authService, permissionService } from '@woat/shared'

// 导入工具函数
import { formatDate, formatMoney, listToTree } from '@woat/shared'

// 导入类型
import type { User, CrudResult } from '@woat/shared'
```

### SASS 样式

```scss
// 仅导入设计标记（推荐）⭐
@use '@woat/shared/styles/abstracts' as *;

// 导入完整样式系统
@use '@woat/shared/styles';
```

---

## ⚡ 3个核心场景

### 场景1: CRUD 页面（5行代码）

```typescript
import { useSmartCrud } from '@woat/shared'

function UserPage() {
  const crud = useSmartCrud({ endpoint: '/core/admin' })
  
  return <Table dataSource={crud.data} loading={crud.loading} />
}
```

**你得到了**:
- ✅ 分页列表
- ✅ 创建/编辑/删除
- ✅ 搜索和刷新
- ✅ 批量操作
- ✅ 选择状态管理

### 场景2: 样式开发（3行代码）

```scss
@use '@woat/shared/styles/abstracts' as *;

.card {
  @include flex-center;
  padding: $spacing-lg;
  @include shadow('md');
}
```

**你得到了**:
- ✅ Flex 居中布局
- ✅ 统一的间距
- ✅ 专业的阴影

### 场景3: 权限控制（1行代码）

```typescript
import { permissionService } from '@woat/shared'

if (permissionService.has('user:create')) {
  // 显示创建按钮
}
```

**你得到了**:
- ✅ 统一的权限检查
- ✅ 支持通配符
- ✅ 角色验证

---

## 🎯 常用模式

### 模式1: 列表查询

```typescript
import { userApi } from '@woat/shared'

const loadUsers = async () => {
  const response = await userApi.list({
    current: 1,
    size: 10,
    status: 'enabled'
  })
  
  if (response.success) {
    console.log(response.data.records)
  }
}
```

### 模式2: 字典使用

```typescript
import { useDict } from '@woat/shared'

function StatusSelect() {
  const { options, getLabel } = useDict('sys_status')
  
  return <Select options={options} />
}
```

### 模式3: 日期格式化

```typescript
import { formatDate, formatDateTime, fromNow } from '@woat/shared'

formatDate(new Date())           // "2025-10-14"
formatDateTime(new Date())       // "2025-10-14 15:30:00"
fromNow('2025-10-14 12:00:00')  // "3小时前"
```

### 模式4: 表单验证

```typescript
import { isPhone, isEmail } from '@woat/shared'

const rules = [
  { validator: (_, value) => isPhone(value) ? Promise.resolve() : Promise.reject('手机号格式错误') }
]
```

### 模式5: 树形数据

```typescript
import { listToTree } from '@woat/shared'

const tree = listToTree(flatList, {
  idField: 'id',
  parentField: 'parentId'
})
```

---

## 🎨 SASS 速查

### 常用变量

```scss
// 颜色
$primary, $success, $warning, $danger

// 间距
$spacing-xs, $spacing-sm, $spacing-md, $spacing-lg, $spacing-xl

// 字体
$font-size-sm, $font-size-md, $font-size-lg

// 圆角
$radius-sm, $radius-md, $radius-lg

// 阴影
$shadow-sm, $shadow-md, $shadow-lg
```

### 常用 Mixins

```scss
// 布局
@include flex-center;
@include grid(3, 20px);

// 文本
@include text-truncate;
@include text-clamp(3);

// 视觉
@include shadow('md');
@include gradient(to right, $primary, $primary-dark);

// 响应式
@include mobile { }
@include tablet { }
@include desktop { }
```

### 常用工具类

```html
<!-- 间距 -->
<div class="p-md m-lg">

<!-- Flex -->
<div class="d-flex justify-between items-center">

<!-- 文本 -->
<span class="text-lg font-bold text-primary">

<!-- 动画 -->
<div class="transition-all hover:scale-105">
```

---

## 💡 最佳实践

### ✅ 推荐做法

```typescript
// ✅ 使用 shared 的 API
import { userApi } from '@woat/shared'
await userApi.list(params)

// ✅ 使用设计变量
@use '@woat/shared/styles/abstracts' as *;
.component { padding: $spacing-md; }

// ✅ 使用类型定义
import type { User } from '@woat/shared'
const users: User[] = []
```

### ❌ 避免的做法

```typescript
// ❌ 不要直接使用 axios
import axios from 'axios'
await axios.get('/api/users')

// ❌ 不要硬编码值
.component { padding: 16px; }

// ❌ 不要使用 any
const users: any[] = []
```

---

## 🆘 常见问题

### Q1: SASS 导入报错 `EISDIR`？
**A**: 确保导入的是文件或有索引的目录：
```scss
// ✅ 正确
@use '@woat/shared/styles/abstracts' as *;

// ❌ 错误（如果目录没有 _index.scss）
@use '@woat/shared/styles/some-dir' as *;
```

### Q2: TypeScript 找不到模块？
**A**: 检查 tsconfig.json 的 paths 配置：
```json
{
  "paths": {
    "@woat/shared": ["../../packages/shared/src"]
  }
}
```

### Q3: API 调用 401 错误？
**A**: 确保已设置 Token：
```typescript
import { storage } from '@woat/shared'
storage.setToken('your-token')
```

---

## 📚 学习路径

### 第1天: 基础使用
- 阅读 README.md
- 尝试使用 useSmartCrud
- 使用 SASS 变量

### 第2天: API 调用
- 查看 API 模块
- 尝试用户管理 API
- 了解错误处理

### 第3天: 样式系统
- 阅读 SASS-GUIDE.md
- 使用 Mixins
- 尝试响应式布局

### 第4天: 高级功能
- WebSocket 实时数据
- 权限控制
- 字典服务

### 第5天: 项目实战
- 实现完整的 CRUD 页面
- 应用样式系统
- 集成所有功能

---

## 🚀 开始使用

```bash
# 1. 确保在 monorepo 中
cd /path/to/WOAT

# 2. 在 admin 或其他项目中导入
import { useSmartCrud } from '@woat/shared'
@use '@woat/shared/styles/abstracts' as *;

# 3. 开始开发！
```

**祝您使用愉快！** 🎉

---

**提示**: 更多详细信息请查看：
- 📖 [README.md](./README.md) - 完整文档
- 🎨 [SASS-GUIDE.md](./SASS-GUIDE.md) - 样式指南
- 📋 [FEATURES.md](./FEATURES.md) - 功能清单
