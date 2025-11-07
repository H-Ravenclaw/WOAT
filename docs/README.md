# WOAT 项目文档

> 📚 完整的项目文档索引

## 📖 文档导航

### 🚀 快速入门

| 文档 | 说明 |
|------|------|
| [项目主文档](../README.md) | 项目概述、快速开始、技术栈 |
| [环境配置](../env/README.md) | 环境变量配置说明 |
| [开发指南](./guides/development-guide.md) | 开发环境搭建、开发流程、代码规范 |

### 🏗️ 架构文档

| 文档 | 说明 |
|------|------|
| [整体架构](./architecture/overview.md) | 项目架构总览、技术选型、Monorepo 架构 |
| [认证与权限](./architecture/auth-permission.md) | 认证系统、权限模型、跨应用认证 |
| [状态管理](./architecture/state-management.md) | Zustand + TanStack Query（待补充） |
| [样式系统](./architecture/styling.md) | SASS 设计系统（待补充） |

### 🚀 部署文档

| 文档 | 说明 |
|------|------|
| [部署指南](./deployment/deployment-guide.md) | 构建打包、生产部署、Nginx 配置 |
| [Nginx 配置详解](./deployment/nginx-config.md) | Nginx 详细配置（待补充） |
| [跨应用部署](./deployment/cross-app-deployment.md) | Admin 和 Portal 跨应用部署（待补充） |

### 🧩 组件文档

| 文档 | 说明 |
|------|------|
| [AdminPageWrapper](./components/admin-page-wrapper.md) | Admin 页面包装组件 |
| [权限控制组件](./components/permission-control.md) | PermissionButton / PermissionWrapper / usePagePermissions |
| [SmartCrudPage](./components/smart-crud-page.md) | CRUD 页面组件（待补充） |

### 📦 包文档

| 文档 | 说明 |
|------|------|
| [Shared 包](../packages/shared/README.md) | 共享包使用说明 |
| [SASS 样式指南](../packages/shared/SASS-GUIDE.md) | SASS 样式系统详细指南 |
| [功能清单](../packages/shared/FEATURES.md) | Shared 包功能清单 |

### 📝 其他文档

| 文档 | 说明 |
|------|------|
| [常见问题](./guides/faq.md) | 常见问题解答（待补充） |
| [更新日志](./guides/changelog.md) | 版本更新记录（待补充） |
| [归档文档](./archived/README.md) | 已归档的旧文档 |

## 📂 文档结构

```
docs/
├── README.md                    # 本文件 - 文档索引
├── guides/                      # 开发指南
│   ├── development-guide.md     # 开发指南
│   ├── faq.md                   # 常见问题（待补充）
│   └── changelog.md             # 更新日志（待补充）
├── architecture/                # 架构文档
│   ├── overview.md              # 整体架构
│   ├── auth-permission.md       # 认证与权限
│   ├── state-management.md      # 状态管理（待补充）
│   └── styling.md               # 样式系统（待补充）
├── deployment/                  # 部署文档
│   ├── deployment-guide.md      # 部署指南
│   ├── nginx-config.md          # Nginx 配置（待补充）
│   └── cross-app-deployment.md  # 跨应用部署（待补充）
├── components/                  # 组件文档
│   ├── admin-page-wrapper.md    # AdminPageWrapper
│   ├── permission-control.md    # 权限控制组件
│   └── smart-crud-page.md       # SmartCrudPage（待补充）
└── archived/                    # 已归档文档
    └── README.md                # 归档说明
```

## 📚 核心概念

### 认证与权限

- **认证方式**: Cookie-based Session
- **权限模型**: RBAC (Role-Based Access Control)
- **权限类型**: 菜单权限 + 操作权限
- **跨应用认证**: Portal 和 Admin 共享会话

详细说明请查看 [认证与权限系统](./architecture/auth-permission.md)

### Monorepo 架构

- **包管理**: Yarn Berry Workspaces
- **应用**: Admin、Portal、Demo
- **共享包**: @woat/shared
- **类型系统**: TypeScript Project References

详细说明请查看 [整体架构](./architecture/overview.md)

### 样式系统

- **CSS 预处理**: SASS (Dart Sass)
- **样式隔离**: CSS Modules
- **设计系统**: 完整的变量、函数、mixins
- **响应式**: Mobile First 设计

详细说明请查看 [SASS 样式指南](../packages/shared/SASS-GUIDE.md)

## 🔧 开发流程

### 1. 环境搭建

```bash
# 克隆项目
git clone <repository-url>
cd WOAT

# 启用 Corepack
corepack enable

# 安装依赖
yarn install

# 启动开发服务器
yarn dev:all
```

### 2. 功能开发

```bash
# 创建功能分支
git checkout -b feature/new-feature

# 开发...

# 代码检查
yarn lint
yarn type-check

# 提交代码
git commit -m "feat: 添加新功能"
```

### 3. 部署上线

```bash
# 构建生产版本
yarn build

# 部署到服务器
# 详见部署指南
```

## 📖 学习路径

### 新手入门

1. 阅读 [项目主文档](../README.md) 了解项目概况
2. 按照 [开发指南](./guides/development-guide.md) 搭建开发环境
3. 阅读 [整体架构](./architecture/overview.md) 理解项目结构
4. 查看 [Shared 包文档](../packages/shared/README.md) 学习共享代码

### 功能开发

1. 阅读 [开发指南](./guides/development-guide.md) 了解开发规范
2. 查看 [组件文档](./components/) 学习组件使用
3. 阅读 [认证与权限](./architecture/auth-permission.md) 实现权限控制
4. 参考 [SASS 样式指南](../packages/shared/SASS-GUIDE.md) 编写样式

### 部署运维

1. 阅读 [部署指南](./deployment/deployment-guide.md) 了解部署流程
2. 配置 [环境变量](../env/README.md)
3. 设置 Nginx（参考部署指南中的配置示例）

## 🤝 贡献文档

### 文档规范

1. **Markdown 格式**
   - 使用标准 Markdown 语法
   - 代码块指定语言
   - 表格对齐整洁

2. **文档结构**
   - 包含目录（`## 📋 目录`）
   - 清晰的章节划分
   - 适当的示例代码

3. **命名规范**
   - 文件名使用 kebab-case
   - 英文文件名（中文在文档内容中）
   - 见名知意

### 添加新文档

1. 在相应目录创建文档文件
2. 更新本索引文件
3. 在其他相关文档中添加交叉引用
4. 提交 Pull Request

### 更新现有文档

1. 保持文档结构一致
2. 更新文档修改日期
3. 添加更新说明（如需要）

## 📞 获取帮助

### 文档问题

- 文档有错误或不清楚？提交 Issue 或 PR
- 需要补充文档？在 Issue 中说明需求
- 文档建议？欢迎讨论和改进

### 技术支持

- 开发问题：查看 [常见问题](./guides/faq.md)
- Bug 反馈：提交 GitHub Issue
- 功能建议：提交 Feature Request

## 📅 更新记录

| 日期 | 更新内容 |
|------|---------|
| 2024-11 | 重构文档体系，整理归档旧文档 |
| 2024-11 | 新增架构、部署、组件文档 |
| 2024-11 | 完善开发指南和文档索引 |

---

**文档维护**: 欢迎所有开发者贡献文档，保持文档的准确性和完整性。

**反馈渠道**: 
- GitHub Issues
- Pull Requests
- 团队内部讨论

**下一步计划**:
- [ ] 补充状态管理文档
- [ ] 补充样式系统架构文档
- [ ] 添加常见问题文档
- [ ] 添加更新日志
- [ ] 补充 Nginx 配置详解
- [ ] 添加测试文档

