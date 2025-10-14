# @woat/shared - 更新日志

## [1.0.0] - 2025-10-14

### 🎉 初始版本发布

完整实现了企业级 React 组件库与服务框架的基础设施。

### ✨ 新增功能

#### 类型系统
- 新增完整的 TypeScript 类型定义系统
- 新增 50+ 个接口和类型
- 支持完整的类型推导和智能提示

#### 服务层
- 新增统一的 API 客户端（基于 Axios）
- 新增请求/响应拦截器
- 新增认证服务（登录、Token管理）
- 新增权限服务（权限检查、角色验证）
- 新增字典服务（数据缓存、批量加载）
- 新增存储服务（LocalStorage/SessionStorage）
- 新增 WebSocket 服务（自动重连、心跳）

#### API 模块
- 新增认证 API（10个接口）
- 新增系统管理 API（40+个接口）
  - 用户、角色、组织、岗位
  - 菜单、字典、配置、日志
- 新增 IoT 物联网 API（40+个接口）
  - 设备、产品、协议、网关
  - 数据采集、告警管理
- 新增视频监控 API（30+个接口）
  - 视频设备、通道、录像
  - PTZ控制、流管理

#### Hooks 库
- 新增 useSmartCrud - 智能CRUD Hook
- 新增 useDict - 字典数据Hook
- 新增 useWebSocket - WebSocket连接Hook
- 新增 useAuth - 认证Hook
- 新增 usePermission - 权限Hook
- 新增 useRequest - 通用请求Hook
- 新增 useTable - 表格状态Hook
- 新增 useForm - 表单状态Hook

#### 工具函数
- 新增格式化工具（14个函数）
- 新增验证工具（15个函数）
- 新增日期工具（10个函数，含dayjs配置）
- 新增树形工具（9个函数）
- 新增请求工具（9个函数）

#### SASS 样式系统
- 新增完整的设计变量系统（100+变量）
- 新增 SASS 函数库（15+函数）
- 新增 Mixins 库（30+mixins）
- 新增抽象层索引（支持目录级导入）⭐
- 新增基础样式（重置、排版）
- 新增组件样式（按钮、表单、表格等）
- 新增工具类（200+工具类）
- 新增主题系统（明暗主题切换）

#### 文档
- 新增 README.md - 项目说明和快速开始
- 新增 SASS-GUIDE.md - SASS系统详细使用指南
- 新增 FEATURES.md - 功能清单
- 新增 IMPLEMENTATION.md - 实施总结
- 新增 VERIFICATION.md - 验证报告
- 新增 CHANGELOG.md - 更新日志（本文档）

### 🔧 技术优化

- 使用现代 SASS 模块系统（@use/@forward 替代 @import）
- 消除所有 SASS 编译警告
- 支持 Tree Shaking
- 按需导入支持
- TypeScript 严格模式

### 📦 包配置

- 配置双导出路径（TS模块 + SASS样式）
- 添加 peerDependencies 避免重复打包
- 优化依赖管理

### 🎨 设计规范

- 基于 8px 网格系统
- 10级灰度色板
- 完整的响应式断点
- 统一的动画时长和缓动
- 清晰的层级系统

## [下一步计划]

### v1.1.0 - 业务组件实现
- [ ] SmartCrudPage 组件
- [ ] SmartForm 组件
- [ ] SmartTable 组件
- [ ] SmartSearch 组件
- [ ] PermissionGate 组件
- [ ] DictSelect/DictTag 组件

### v1.2.0 - 在 admin 中应用
- [ ] 集成 shared 包到 admin 项目
- [ ] 实现用户管理模块
- [ ] 实现角色管理模块
- [ ] 实现组织管理模块

### v1.3.0 - demo 功能迁移
- [ ] IoT 设备管理
- [ ] 视频监控
- [ ] 数据大屏

---

**版本**: 1.0.0  
**发布日期**: 2025-10-14  
**状态**: ✅ 生产就绪  
**维护者**: WOAT Team
