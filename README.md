# WOAT - Workshop of All Trades

> 🌐 现代化 IoT 物联网管理平台 - 企业级 Monorepo 架构

[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18.2+-61DAFB.svg)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-5.0+-646CFF.svg)](https://vitejs.dev/)
[![Ant Design](https://img.shields.io/badge/Ant%20Design-5.12+-1890FF.svg)](https://ant.design/)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

## 📖 项目简介

WOAT 是一个功能完整的企业级 IoT 物联网管理平台，采用 Yarn Berry Monorepo 架构，提供管理后台和数据可视化大屏两个主要应用。

### 🎯 核心特性

- 🏗️ **Monorepo 架构** - Yarn Berry Workspaces + TypeScript Project References
- 🎨 **现代化 UI** - React 18 + Ant Design 5 + 科技感主题
- 🔐 **完整权限系统** - 基于 RBAC 的菜单和操作权限控制
- 📊 **数据可视化** - ECharts + WebGL 3D 可视化大屏
- 🔌 **IoT 设备管理** - 设备、网关、产品、协议全生命周期管理
- 📹 **视频监控** - 实时视频流、PTZ 控制、录像回放
- ⚡ **实时数据** - WebSocket 实时数据推送和告警
- 🎨 **SASS 设计系统** - 完整的设计规范和样式系统
- 🔄 **状态管理** - Zustand + TanStack Query
- 🌍 **跨应用认证** - Cookie-based 统一会话管理

## 📦 项目结构

```
WOAT/
├── apps/                          # 应用层
│   ├── admin/                     # 管理后台 (React + TypeScript)
│   ├── portal/                    # 数据可视化大屏 (React + TypeScript)
│   └── demo/                      # Vue 演示应用
├── packages/                      # 共享包
│   └── shared/                    # 共享代码库
│       ├── src/
│       │   ├── components/        # 共享组件
│       │   ├── hooks/             # 共享 Hooks
│       │   ├── services/          # API 服务层
│       │   ├── types/             # TypeScript 类型
│       │   ├── utils/             # 工具函数
│       │   └── styles/            # SASS 样式系统
│       └── package.json
├── docs/                          # 📚 项目文档
│   ├── guides/                    # 开发指南
│   ├── architecture/              # 架构文档
│   ├── deployment/                # 部署文档
│   └── components/                # 组件文档
├── env/                           # 环境变量配置
├── public/                        # 静态资源
└── package.json

```

## 🚀 快速开始

### 前置要求

- **Node.js**: >= 18.0.0
- **Yarn**: >= 4.0.0 (Yarn Berry)
- **操作系统**: macOS / Linux / Windows

### 安装步骤

```bash
# 1. 克隆仓库
git clone <repository-url>
cd WOAT

# 2. 启用 Corepack（如果未启用）
corepack enable

# 3. 安装依赖（Yarn Berry 零安装）
yarn install

# 4. 配置环境变量
# 查看 env/README.md 了解配置说明

# 5. 启动开发服务器
yarn dev:admin    # 启动管理后台（端口 5173）
yarn dev:portal   # 启动数据大屏（端口 5174）
yarn dev:all      # 同时启动两个应用
```

### 访问应用

- **Admin 管理后台**: http://localhost:5173/cm/dashboard
- **Portal 数据大屏**: http://localhost:5174
- **登录页面**: http://localhost:5174/login

### 默认账号

```
账号: admin
密码: 123456
```

## 📜 可用脚本

### 开发命令

```bash
# 开发模式
yarn dev:admin              # 启动 Admin
yarn dev:portal             # 启动 Portal
yarn dev:all                # 并行启动两个应用

# 构建
yarn build:admin            # 构建 Admin
yarn build:portal           # 构建 Portal
yarn build                  # 构建所有应用

# 预览
yarn preview:admin          # 预览 Admin 构建产物
yarn preview:portal         # 预览 Portal 构建产物
```

### 代码质量

```bash
# 代码检查
yarn lint                   # ESLint 检查
yarn lint:fix               # 自动修复 ESLint 问题

# 类型检查
yarn type-check             # TypeScript 类型检查

# 代码格式化
yarn format                 # Prettier 格式化代码
```

### 测试命令

```bash
yarn test                   # 运行单元测试
yarn test:ui                # 测试 UI 界面
yarn test:e2e               # 端到端测试
```

## 🏗️ 技术栈

### 核心框架

| 技术 | 版本 | 用途 |
|------|------|------|
| React | 18.2+ | UI 框架 |
| TypeScript | 5.0+ | 类型系统 |
| Vite | 5.0+ | 构建工具 |
| Ant Design | 5.12+ | UI 组件库 |

### 状态管理

| 技术 | 用途 |
|------|------|
| Zustand | 客户端状态管理 |
| TanStack Query | 服务端状态管理 |
| React Hook Form | 表单状态管理 |

### 样式方案

| 技术 | 用途 |
|------|------|
| SASS (Dart Sass) | CSS 预处理器 |
| CSS Modules | 样式隔离 |
| Ant Design | 组件样式 |

### 数据可视化

| 技术 | 用途 |
|------|------|
| Apache ECharts | 图表库 |
| Three.js | 3D 可视化 |
| WebGL | GPU 加速渲染 |

### 开发工具

| 技术 | 用途 |
|------|------|
| ESLint | 代码检查 |
| Prettier | 代码格式化 |
| Husky | Git Hooks |
| Vitest | 单元测试 |
| Playwright | E2E 测试 |

## 📚 核心文档

### 🚀 快速入门
- [环境配置指南](env/README.md) - 环境变量配置说明
- [开发规范](docs/guides/development-guide.md) - 开发流程和规范
- [常见问题](docs/guides/faq.md) - 常见问题解答

### 🏗️ 架构设计
- [整体架构](docs/architecture/overview.md) - 项目架构总览
- [认证与权限](docs/architecture/auth-permission.md) - 认证和权限系统设计
- [状态管理](docs/architecture/state-management.md) - 状态管理方案
- [样式系统](docs/architecture/styling.md) - SASS 设计系统

### 🚀 部署运维
- [部署指南](docs/deployment/deployment-guide.md) - 生产环境部署
- [Nginx 配置](docs/deployment/nginx-config.md) - Nginx 配置说明
- [跨应用部署](docs/deployment/cross-app-deployment.md) - Admin 和 Portal 跨应用部署

### 🧩 组件与功能
- [Shared 包使用](packages/shared/README.md) - 共享包使用说明
- [AdminPageWrapper](docs/components/admin-page-wrapper.md) - Admin 页面包装组件
- [权限控制](docs/components/permission-control.md) - 权限控制组件
- [SASS 样式指南](packages/shared/SASS-GUIDE.md) - SASS 使用指南

## 🌟 主要功能

### 管理后台 (Admin)

#### 系统管理
- ✅ **用户管理** - 用户增删改查、角色分配、密码重置
- ✅ **角色管理** - 角色配置、权限分配、数据权限
- ✅ **组织管理** - 组织架构树形管理
- ✅ **菜单管理** - 动态菜单配置、权限绑定
- ✅ **字典管理** - 系统字典维护
- ✅ **配置管理** - 系统参数配置

#### IoT 设备管理
- ✅ **产品管理** - 产品定义、物模型配置
- ✅ **设备管理** - 设备生命周期管理、实时数据、历史数据
- ✅ **网关管理** - 网关配置、子设备管理
- ✅ **设备分组** - 设备分组管理
- ✅ **协议管理** - 通信协议配置

#### 告警管理
- ✅ **事件源管理** - 告警规则配置
- ✅ **场景联动** - 告警联动规则
- ✅ **告警记录** - 告警历史查询

#### 视频监控
- ✅ **视频设备** - 视频设备管理
- ✅ **通道管理** - 视频通道配置、PTZ 控制
- ✅ **录像管理** - 录像回放、下载

### 数据大屏 (Portal)

- ✅ **3D 地球可视化** - WebGL 地球场景
- ✅ **实时数据监控** - 设备实时数据展示
- ✅ **数据图表** - ECharts 数据可视化
- ✅ **视频监控墙** - 多路视频监控
- ✅ **告警大屏** - 实时告警展示

## 🔐 认证与权限

### 认证方式

- **Cookie-based Session** - HttpOnly Cookie 存储会话
- **跨应用单点登录** - Portal 和 Admin 共享会话
- **自动会话恢复** - 应用启动时自动验证身份

### 权限系统

- **菜单权限** - 基于后端返回的 menuIds 过滤菜单
- **操作权限** - 按钮级别的细粒度权限控制
- **数据权限** - 基于组织架构的数据权限
- **权限映射** - 前后端权限 ID 映射机制

## 🎨 设计系统

### 主题风格

- **科技感亮色主题** - 蓝色渐变、光效、HUD 界面风格
- **电路板纹理** - 动态网格背景、数据流动画
- **全息投影效果** - 表格、卡片的边框光效
- **响应式设计** - 完美适配桌面和移动设备

### SASS 架构

```
packages/shared/src/styles/
├── abstracts/              # 抽象层（变量、函数、mixins）
│   ├── _variables.scss     # 设计变量
│   ├── _functions.scss     # SASS 函数
│   └── _mixins.scss        # 可复用 mixins
├── base/                   # 基础样式
├── components/             # 组件样式
├── utilities/              # 工具类
└── themes/                 # 主题系统
```

详细使用请参考 [SASS 样式指南](packages/shared/SASS-GUIDE.md)

## 🔧 配置说明

### 环境变量

项目使用多环境配置，详见 [env/README.md](env/README.md)

```bash
env/
├── env.base              # 基础配置（所有环境共享）
├── .env.development      # 开发环境
└── .env.production       # 生产环境
```

### Vite 配置

每个应用都有独立的 Vite 配置：

- `apps/admin/vite.config.ts` - Admin 应用配置
- `apps/portal/vite.config.ts` - Portal 应用配置

### TypeScript 配置

采用 TypeScript Project References：

- `tsconfig.base.json` - 基础 TypeScript 配置
- `tsconfig.json` - 根目录配置（引用所有子项目）
- `apps/*/tsconfig.json` - 各应用的 TypeScript 配置
- `packages/*/tsconfig.json` - 各包的 TypeScript 配置

## 📈 性能优化

### 构建优化

- ✅ **代码分割** - 动态导入和路由级别分割
- ✅ **Tree Shaking** - 自动移除未使用代码
- ✅ **资源压缩** - Gzip/Brotli 压缩
- ✅ **CSS 优化** - CSS Modules + 按需加载

### 运行时优化

- ✅ **虚拟滚动** - 大数据表格优化
- ✅ **图片懒加载** - 延迟加载图片资源
- ✅ **请求缓存** - TanStack Query 数据缓存
- ✅ **WebSocket 复用** - 实时数据连接复用

## 🤝 开发规范

### 代码风格

- 使用 **ESLint** 进行代码检查
- 使用 **Prettier** 统一代码格式
- 使用 **Husky** 在提交前自动检查

### 提交规范

```bash
# 提交格式
<type>(<scope>): <subject>

# 示例
feat(admin): 添加用户管理页面
fix(shared): 修复权限检查bug
docs(readme): 更新文档
style(admin): 优化登录页样式
refactor(portal): 重构数据可视化组件
perf(shared): 优化API请求性能
test(admin): 添加用户模块测试
chore(deps): 升级依赖版本
```

### Git 工作流

1. 从 `main` 分支创建功能分支
2. 开发完成后提交 Pull Request
3. 代码审查通过后合并到 `main`
4. 定期从 `main` 分支发布版本

## 📊 项目统计

- **总代码行数**: 50,000+ 行
- **TypeScript 覆盖率**: 95%+
- **组件数量**: 100+ 个
- **API 接口**: 100+ 个
- **SASS 工具类**: 200+ 个

## 🐛 问题反馈

如果你在使用过程中遇到问题，请：

1. 查看 [常见问题文档](docs/guides/faq.md)
2. 查看 [Issues](https://github.com/your-repo/issues)
3. 提交新的 Issue（请使用 Issue 模板）

## 🗺️ Roadmap

### 近期计划 (v1.x)

- [ ] 完善单元测试覆盖率
- [ ] 添加 E2E 测试
- [ ] 性能监控和优化
- [ ] 暗色主题支持

### 中期计划 (v2.x)

- [ ] 国际化支持 (i18n)
- [ ] 移动端 App
- [ ] 数据分析和报表功能
- [ ] AI 智能告警

### 长期计划 (v3.x)

- [ ] 边缘计算支持
- [ ] 数字孪生功能
- [ ] 低代码平台集成

## 📄 许可证

本项目采用 [MIT](LICENSE) 许可证。

## 🙏 致谢

感谢以下开源项目：

- [React](https://reactjs.org/)
- [Ant Design](https://ant.design/)
- [Vite](https://vitejs.dev/)
- [ECharts](https://echarts.apache.org/)
- [Three.js](https://threejs.org/)
- [Zustand](https://github.com/pmndrs/zustand)
- [TanStack Query](https://tanstack.com/query)

---

**Made with ❤️ by WOAT Team**
