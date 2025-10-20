# 科技感模态框使用指南

## 快速开始

使用 Ant Design 图标的科技感模态框标题。

### 1. 导入组件

```tsx
import { Modal } from 'antd'
import { createModalTitle, ModalTitle } from '@shared/components/AdminPageWrapper'
```

### 2. 使用方式

#### 方式一：使用工具函数（推荐）

```tsx
<Modal
  open={visible}
  title={createModalTitle('用户管理', 'rocket')}
  onOk={handleOk}
  onCancel={handleCancel}
>
  {/* 模态框内容 */}
</Modal>
```

#### 方式二：直接使用组件

```tsx
<Modal
  open={visible}
  title={<ModalTitle title="系统设置" icon="setting" />}
  onOk={handleOk}
  onCancel={handleCancel}
>
  {/* 模态框内容 */}
</Modal>
```

### 3. 可用图标类型

| 图标类型 | 说明 | 适用场景 |
|---------|------|---------|
| `rocket` | 火箭（默认） | 通用科技感 |
| `thunderbolt` | 闪电 | 快速操作、性能相关 |
| `api` | API连接 | 接口、集成相关 |
| `radar` | 雷达 | 监控、扫描相关 |
| `bulb` | 灯泡 | 创意、提示相关 |
| `star` | 星星 | 收藏、推荐相关 |
| `dashboard` | 仪表盘 | 数据、统计相关 |
| `setting` | 设置 | 配置、系统设置 |

### 4. 完整示例

```tsx
import React, { useState } from 'react'
import { Modal, Form, Input, Button } from 'antd'
import { createModalTitle } from '@shared/components/AdminPageWrapper'

export const UserModal: React.FC = () => {
  const [visible, setVisible] = useState(false)
  const [form] = Form.useForm()

  const handleOk = async () => {
    const values = await form.validateFields()
    console.log('表单数据:', values)
    setVisible(false)
  }

  return (
    <>
      <Button type="primary" onClick={() => setVisible(true)}>
        新增用户
      </Button>
      
      <Modal
        open={visible}
        title={createModalTitle('新增用户', 'rocket')}
        onOk={handleOk}
        onCancel={() => setVisible(false)}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="username"
            label="用户名"
            rules={[{ required: true, message: '请输入用户名' }]}
          >
            <Input placeholder="请输入用户名" />
          </Form.Item>
          
          <Form.Item
            name="email"
            label="邮箱"
            rules={[
              { required: true, message: '请输入邮箱' },
              { type: 'email', message: '请输入有效的邮箱地址' }
            ]}
          >
            <Input placeholder="请输入邮箱" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  )
}
```

### 5. 样式特性

模态框标题包含以下科技感效果：

- **渐变文字**：蓝色到绿色的渐变动画
- **发光效果**：文字周围的光晕效果
- **图标动画**：图标的脉冲缩放动画
- **响应式布局**：图标和文字的自适应排列

所有样式已在 `modals.scss` 中预配置，无需额外设置。

### 6. 类型定义

```typescript
// 图标类型
type ModalIconType = 
  | 'thunderbolt'
  | 'rocket'
  | 'api'
  | 'radar'
  | 'bulb'
  | 'star'
  | 'dashboard'
  | 'setting'

// 组件Props
interface ModalTitleProps {
  title: string
  icon?: ModalIconType
}

// 工具函数
function createModalTitle(
  title: string, 
  icon?: ModalIconType
): React.ReactElement
```

## 自定义样式

如需自定义图标颜色或动画，可在项目中覆盖以下CSS类：

```scss
.tech-modal-title__icon {
  color: your-custom-color;
  animation: your-custom-animation;
}
```

## 注意事项

1. 确保项目中已安装 `@ant-design/icons`
2. 样式文件 `modals.scss` 已自动导入，无需手动引入
3. 图标默认为 `rocket`，可根据场景选择合适的图标
