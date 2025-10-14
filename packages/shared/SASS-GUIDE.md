# WOAT Design System - SASS 样式系统使用指南

## 概述

`@woat/shared` 包提供了一套完整的 SASS 样式系统，包含设计变量、mixins、组件样式和工具类。

## 安装使用

### 1. 在项目中引入样式系统

#### 方式一：引入完整样式系统（包含所有CSS）

```scss
// 在主样式文件中引入完整系统
@use '@woat/shared/styles';
```

#### 方式二：仅引入抽象层（无CSS输出，推荐）⭐

```scss
// 仅导入变量、函数、mixins，不产生任何CSS
@use '@woat/shared/styles/abstracts' as *;

// 现在可以使用所有变量和mixins
.my-component {
  padding: $spacing-md;
  @include flex-center;
}
```

#### 方式三：按需引入具体模块

```scss
// 导入抽象层
@use '@woat/shared/styles/abstracts' as *;

// 仅导入需要的工具类
@use '@woat/shared/styles/utilities/spacing';
@use '@woat/shared/styles/utilities/flex';
```

### 2. 在 React 组件中使用

```typescript
// 方式1: 在入口文件引入完整样式
import '@woat/shared/styles'

// 方式2: 在组件样式文件中使用抽象层
// Component.module.scss
@use '@woat/shared/styles/abstracts' as *;

.container {
  padding: $spacing-lg;
  @include flex-center;
}
```

### 3. 推荐使用模式

**对于应用项目（如 admin、portal）**：
```scss
// global.scss - 仅导入抽象层
@use '@woat/shared/styles/abstracts' as *;

// 使用设计标记编写自定义样式
.app {
  font-family: $font-family-primary;
  background: $bg-layout;
}
```

**对于需要快速原型的页面**：
```scss
// 导入完整样式系统，使用工具类快速开发
@use '@woat/shared/styles';
```

## 样式系统结构

```
styles/
├── abstracts/          # 抽象层（变量、函数、mixins）
│   ├── _index.scss     # 抽象层索引（允许目录级导入）
│   ├── _functions.scss # SASS函数
│   ├── _variables.scss # 设计变量
│   └── _mixins.scss    # 混入库
├── base/              # 基础样式
│   ├── _reset.scss    # 样式重置
│   ├── _base.scss     # 基础样式
│   └── _typography.scss # 排版系统
├── components/        # 组件样式
│   ├── _button.scss   # 按钮
│   ├── _form.scss     # 表单
│   ├── _table.scss    # 表格
│   ├── _card.scss     # 卡片
│   ├── _modal.scss    # 模态框
│   └── _layout.scss   # 布局
├── utilities/         # 工具类
│   ├── _spacing.scss  # 间距
│   ├── _text.scss     # 文本
│   ├── _colors.scss   # 颜色
│   ├── _flex.scss     # Flex布局
│   ├── _display.scss  # 显示
│   └── _animations.scss # 动画
├── themes/           # 主题
│   └── _theme.scss   # 主题变量
└── index.scss        # 入口文件
```

## 核心功能

### 1. 设计变量

#### 颜色系统
```scss
// 主色调
$primary: #1890ff;
$success: #52c41a;
$warning: #faad14;
$danger: #ff4d4f;
$info: #13c2c2;

// 中性色（10级灰度）
$gray-1 到 $gray-10

// 使用示例
.my-component {
  color: $primary;
  background-color: $gray-2;
}
```

#### 间距系统（基于8px网格）
```scss
$spacing-xs: 4px;   // 0.5x
$spacing-sm: 8px;   // 1x
$spacing-md: 16px;  // 2x
$spacing-lg: 24px;  // 3x
$spacing-xl: 32px;  // 4x
```

#### 字体系统
```scss
// 字体大小
$font-size-xs: 12px;
$font-size-sm: 14px;
$font-size-md: 16px;
$font-size-lg: 18px;
$font-size-xl: 20px;

// 字重
$font-weight-light: 300;
$font-weight-normal: 400;
$font-weight-medium: 500;
$font-weight-semibold: 600;
$font-weight-bold: 700;
```

### 2. Mixins 库

#### 布局 Mixins
```scss
// Flex布局
@include flex(row, center, center); // 方向、主轴对齐、交叉轴对齐

// Flex居中
@include flex-center;

// Grid布局
@include grid(3, 20px); // 列数、间距

// 绝对定位居中
@include absolute-center;

// 固定宽高比
@include aspect-ratio(16, 9);
```

#### 响应式 Mixins
```scss
// 断点向上
@include breakpoint-up('md') {
  // 768px 及以上
}

// 断点向下
@include breakpoint-down('lg') {
  // 991px 及以下
}

// 简写
@include mobile { }  // < 576px
@include tablet { }  // 576px - 991px
@include desktop { } // >= 992px
```

#### 文本 Mixins
```scss
// 文本截断
@include text-truncate;

// 多行文本截断
@include text-clamp(3); // 3行

// 文本样式
@include text-style($font-size-lg, $font-weight-bold, $primary);
```

#### 视觉效果 Mixins
```scss
// 阴影
@include shadow('md'); // sm, md, lg, xl, 2xl

// 渐变
@include gradient(to right, $primary, $primary-dark);

// 毛玻璃效果
@include glassmorphism(rgba(255, 255, 255, 0.8), 10px);

// 过渡效果
@include transition(all, 250ms, ease-in-out);
```

### 3. 组件样式

#### 按钮组件
```scss
// 基础按钮
.btn { }

// 按钮变体
.btn-primary { }
.btn-success { }
.btn-danger { }

// 按钮尺寸
.btn-xs { }
.btn-sm { }
.btn-lg { }
.btn-xl { }

// 按钮样式
.btn-outline-primary { }
.btn-text { }
.btn-link { }

// 特殊按钮
.btn-block { }    // 块级按钮
.btn-circle { }   // 圆形按钮
.btn-loading { }  // 加载状态
```

### 4. 工具类

#### 间距工具类
```scss
// Margin
.m-0, .m-xs, .m-sm, .m-md, .m-lg, .m-xl
.mt-*, .mr-*, .mb-*, .ml-*  // 单边
.mx-*, .my-*                 // 双边

// Padding
.p-0, .p-xs, .p-sm, .p-md, .p-lg, .p-xl
.pt-*, .pr-*, .pb-*, .pl-*  // 单边
.px-*, .py-*                 // 双边

// Gap (Flex/Grid)
.gap-0, .gap-xs, .gap-sm, .gap-md, .gap-lg
```

#### Flex工具类
```scss
// 容器
.flex, .inline-flex

// 方向
.flex-row, .flex-col

// 对齐
.justify-center, .items-center
.justify-between, .items-start

// 增长
.flex-1, .flex-auto, .flex-none
```

#### 显示工具类
```scss
// Display
.d-none, .d-block, .d-flex, .d-grid

// 定位
.position-relative, .position-absolute

// 宽高
.w-100, .h-100, .w-full, .h-screen

// 溢出
.overflow-hidden, .overflow-auto
```

#### 动画工具类
```scss
// 过渡
.transition-all
.transition-colors
.transition-opacity

// 预设动画
.animate-spin    // 旋转
.animate-pulse   // 脉冲
.animate-bounce  // 弹跳
.animate-ping    // 涟漪
```

### 5. 主题系统

支持明暗主题切换：

```scss
// HTML标签添加主题属性
<html data-theme="dark">

// CSS变量自动切换
:root {
  --color-primary: #1890ff;
  --text-primary: #262626;
  --bg-primary: #ffffff;
}

[data-theme="dark"] {
  --color-primary: #40a9ff;
  --text-primary: #fafafa;
  --bg-primary: #262626;
}
```

## 最佳实践

### 1. 使用设计变量而非硬编码值

```scss
// ❌ 不好
.component {
  padding: 16px;
  color: #1890ff;
}

// ✅ 好
.component {
  padding: $spacing-md;
  color: $primary;
}
```

### 2. 优先使用 Mixins

```scss
// ❌ 不好
.card {
  display: flex;
  justify-content: center;
  align-items: center;
}

// ✅ 好
.card {
  @include flex-center;
}
```

### 3. 响应式设计

```scss
.component {
  font-size: $font-size-lg;
  
  @include mobile {
    font-size: $font-size-md;
  }
}
```

### 4. 组合工具类

```html
<!-- 使用工具类快速布局 -->
<div class="d-flex justify-between items-center p-md">
  <h2 class="text-xl font-bold">标题</h2>
  <button class="btn btn-primary">操作</button>
</div>
```

### 5. 自定义组件样式

```scss
// 使用现代 @use 语法引入抽象层
@use '@woat/shared/styles/abstracts' as *;

// 使用设计系统创建自定义组件
.custom-component {
  @include shadow('md');
  padding: $spacing-lg;
  border-radius: $radius-md;
  
  &-title {
    @include text-style($font-size-xl, $font-weight-bold);
    margin-bottom: $spacing-md;
  }
}
```

### 6. @use vs @import 的区别 ⚠️

本样式系统已升级为现代 SASS 语法：

| 特性 | @import (旧) | @use (新) ⭐ |
|------|-------------|------------|
| 命名空间 | 无，全局污染 | 有，默认带命名空间 |
| 重复加载 | 会重复加载 | 自动去重 |
| 私有成员 | 不支持 | 支持 `_` 前缀私有 |
| 性能 | 较差 | 更好 |
| 状态 | 将被废弃 | 官方推荐 |

**推荐使用 `@use` 和 `@forward`：**

```scss
// ✅ 推荐：使用 @use
@use '@woat/shared/styles/abstracts' as *;

// ❌ 旧方式：使用 @import（将被废弃）
@import '@woat/shared/styles/abstracts';
```

## 扩展样式系统

### 添加自定义变量

```scss
// 在项目中创建 _custom-variables.scss
$custom-primary: #722ed1;
$custom-spacing: 40px;

// 覆盖默认变量
$primary: $custom-primary !default;
```

### 添加自定义 Mixins

```scss
// 创建项目专用 mixins
@mixin custom-card {
  @include shadow('lg');
  background: white;
  padding: $spacing-xl;
  border-radius: $radius-lg;
}
```

## 性能优化建议

1. **按需引入**：只引入需要的部分，避免引入整个样式系统
2. **使用 CSS Modules**：在组件中使用 CSS Modules 避免样式冲突
3. **PurgeCSS**：生产环境使用 PurgeCSS 移除未使用的样式
4. **避免深层嵌套**：保持选择器简单，避免超过3层嵌套

## 总结

WOAT Design System 提供了一套完整、灵活、可扩展的样式系统，通过：

- 🎨 **设计变量**：统一的设计语言
- 🔧 **Mixins库**：可复用的样式模式
- 📦 **组件样式**：开箱即用的组件
- 🛠️ **工具类**：快速布局和样式
- 🌓 **主题系统**：支持明暗主题

让您能够快速构建美观、一致的用户界面。
