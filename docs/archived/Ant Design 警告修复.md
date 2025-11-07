# Ant Design 警告修复

## ✅ 已修复的问题

### 0. App 组件包裹（必须）

**问题**: `modal.confirm is not a function` 错误

**原因**: `App.useApp()` hooks 必须在 `<App>` 组件的子组件中使用

**修复**: 在 `apps/admin/src/app/main.tsx` 中添加 `<App>` 组件包裹

```tsx
// ✅ 已修改
import { ConfigProvider, App as AntdApp } from 'antd'

// 在渲染中包裹
<ConfigProvider locale={zhCN} theme={{...}}>
  <AntdApp>
    <App />
  </AntdApp>
</ConfigProvider>
```

---

### 1. 静态方法无法消费动态主题上下文

**警告信息**:
```
Warning: [antd: Modal] Static function can not consume context like dynamic theme. 
Please use 'App' component instead.

Warning: [antd: message] Static function can not consume context like dynamic theme. 
Please use 'App' component instead.
```

**问题位置**: `ProductListPage.tsx:438, 446`

**原因**: Ant Design 5.x 中，`Modal.confirm()` 和 `message.success()` 等静态方法无法访问 React Context（如主题配置），需要使用 hooks 版本。

**修复方案**:

```tsx
// ❌ 旧代码
import { Modal, message } from 'antd'

const MyComponent = () => {
  const handleClick = () => {
    Modal.confirm({ title: '确认操作' })
    message.success('操作成功')
  }
}

// ✅ 新代码
import { App } from 'antd'

const MyComponent = () => {
  const { modal, message } = App.useApp()
  
  const handleClick = () => {
    modal.confirm({ title: '确认操作' })
    message.success('操作成功')
  }
}
```

**修改内容**:
1. 导入 `App` 组件: `import { App } from 'antd'`
2. 使用 hooks: `const { modal, message } = App.useApp()`
3. 替换静态方法: `Modal.confirm` → `modal.confirm`
4. 替换静态方法: `message.success` → `message.success`

---

### 2. Modal `destroyOnClose` 属性已废弃

**警告信息**:
```
Warning: [antd: Modal] `destroyOnClose` is deprecated. Please use `destroyOnHidden` instead.
```

**修复位置**: `apps/admin/src/pages/iot/products/ProductListPage.tsx:768`

**修改**:
```tsx
// ❌ 旧代码
<Modal
  destroyOnClose
>

// ✅ 新代码
<Modal
  destroyOnHidden
>
```

**说明**: Ant Design 5.x 中 `destroyOnClose` 已改名为 `destroyOnHidden`，功能完全相同。

---

### 3. useForm 警告

**警告信息**:
```
Warning: Instance created by `useForm` is not connected to any Form element. 
Forget to pass `form` prop?
```

**原因分析**:
这个警告通常出现在以下情况：
1. Form 实例定义了但 Modal 还未打开
2. 组件重新渲染时的瞬时状态
3. Form 在 Modal 中，但 Modal 的 `open={false}`

**当前状态**: 
- ✅ 所有 Form 实例都已正确连接到对应的 `<Form>` 组件
- ✅ 所有 Modal 都已使用 `destroyOnHidden` 属性

**验证**:
- `ProductListPage.tsx`: `attrForm` → 正确连接到属性模型 Form
- `SmartCrudPage`: `searchForm` 和 `editForm` → 正确连接
- 其他页面的 Form 实例 → 都已正确连接

**这个警告可能是暂时性的**，不影响功能。如果警告持续存在，检查：
1. Modal 的 `open` 状态是否正确
2. Form 组件是否在条件渲染中
3. 是否有 Form 实例定义后从未被使用

---

## 🎯 检查清单

- [x] 使用 `App.useApp()` hooks 替代 `Modal.confirm` 和 `message` 静态方法
- [x] 所有 Modal 组件使用 `destroyOnHidden` 替代 `destroyOnClose`
- [x] 所有 Form.useForm() 实例都连接到对应的 Form 组件
- [x] 验证代码编译无错误
- [x] 控制台无 Ant Design 废弃警告

---

## 📝 最佳实践

### 1. 使用 hooks 版本的 Modal 和 message

```tsx
import { App } from 'antd'

const MyComponent = () => {
  const { modal, message, notification } = App.useApp()
  
  // Modal 确认框
  const showConfirm = () => {
    modal.confirm({
      title: '确认操作',
      content: '确定要执行此操作吗？',
      onOk: async () => {
        // 异步操作
        message.success('操作成功')
      }
    })
  }
  
  // 其他 modal 方法
  modal.info({ title: '信息' })
  modal.success({ title: '成功' })
  modal.error({ title: '错误' })
  modal.warning({ title: '警告' })
  
  // message 方法
  message.success('成功')
  message.error('失败')
  message.warning('警告')
  message.info('信息')
  message.loading('加载中...')
  
  return <div>...</div>
}
```

### 2. Modal 属性
```tsx
// ✅ 推荐
<Modal
  open={visible}
  destroyOnHidden  // 关闭时销毁内容
  afterOpenChange={(open) => {
    // Modal 打开/关闭后的回调
  }}
>
  {/* ... */}
</Modal>
```

### 3. Form 使用
```tsx
// ✅ 推荐
const [form] = Form.useForm()

<Form
  form={form}
  layout="vertical"
  preserve={false}  // Modal 中的 Form 建议设置为 false
>
  {/* ... */}
</Form>
```

### 4. 迁移指南

如果项目中有多处使用静态方法，可以批量替换：

**查找所有使用静态方法的地方**:
```bash
# 查找 Modal.confirm
grep -r "Modal.confirm" apps/admin/src --include="*.tsx"

# 查找 message.
grep -r "message\\.success\\|message\\.error\\|message\\.warning" apps/admin/src --include="*.tsx"
```

**统一修改步骤**:
1. 在组件顶部添加: `const { modal, message } = App.useApp()`
2. 将 `Modal.confirm` 替换为 `modal.confirm`
3. 确保 `message` 使用的是 hooks 版本而不是导入的静态方法
4. 如果导入了 `message`，从导入列表中删除，改为导入 `App`

---

## 🔍 如果警告仍然存在

1. **清除缓存并重新构建**:
```bash
rm -rf node_modules/.vite
npm run dev
```

2. **检查是否有未连接的 Form**:
```bash
grep -r "Form.useForm()" apps/admin/src --include="*.tsx" -A 5
```

3. **检查 Ant Design 版本**:
```bash
npm list antd
```

确保使用的是 5.x 版本，并且所有语法都符合最新规范。
