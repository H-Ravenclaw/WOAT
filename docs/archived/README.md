# 已归档文档

本目录包含已归档的旧文档，这些文档的内容已整合到新的文档体系中。

## 📂 归档说明

这些文档已被更完整、更结构化的新文档所替代。保留它们是为了：
- 历史参考
- 开发过程追溯
- 特定技术细节查阅

## 📋 归档文档列表

### 架构和设计

| 文档 | 归档原因 | 新文档位置 |
|------|---------|-----------|
| `跨应用认证与部署指南.md` | 已整合到新文档 | [认证与权限系统](../architecture/auth-permission.md)<br/>[部署指南](../deployment/deployment-guide.md) |
| `COMPREHENSIVE-EVALUATION-2024.md` | 项目评估报告 | - |

### 组件和功能

| 文档 | 归档原因 | 新文档位置 |
|------|---------|-----------|
| `AdminPageWrapper使用说明.md` | 已重写为新文档 | [AdminPageWrapper](../components/admin-page-wrapper.md) |
| `PageLoading组件实现说明.md` | 组件已废弃或更新 | - |
| `RouteListener组件说明.md` | 已整合到架构文档 | [整体架构](../architecture/overview.md) |
| `React性能优化笔记-useMemo-useCallback-useRef.md` | 已整合到开发指南 | [开发指南](../guides/development-guide.md) |

### 权限系统

| 文档 | 归档原因 | 新文档位置 |
|------|---------|-----------|
| `菜单权限实现文档.md` | 已整合 | [认证与权限系统](../architecture/auth-permission.md) |
| `权限系统完善总结.md` | 已整合 | [权限控制组件](../components/permission-control.md) |
| `权限功能测试指南.md` | 已整合到开发指南 | [开发指南](../guides/development-guide.md) |

### 样式和美化

| 文档 | 归档原因 | 新文档位置 |
|------|---------|-----------|
| `Admin-科技感样式迁移指南.md` | 已整合 | [AdminPageWrapper](../components/admin-page-wrapper.md)<br/>[SASS 指南](../../packages/shared/SASS-GUIDE.md) |
| `ADMIN-美化升级报告.md` | 历史报告 | [SASS 指南](../../packages/shared/SASS-GUIDE.md) |

### 部署和配置

| 文档 | 归档原因 | 新文档位置 |
|------|---------|-----------|
| `服务器Nginx配置说明.md` | 已重写 | [部署指南](../deployment/deployment-guide.md) |

### Bug 修复和问题

| 文档 | 归档原因 | 新文档位置 |
|------|---------|-----------|
| `Admin登录跳转问题最终修复.md` | 问题已解决 | 已整合到认证系统文档 |
| `Ant Design 组件警告修复完成.md` | 历史修复记录 | - |
| `Ant Design 警告修复.md` | 历史修复记录 | - |
| `HIGH-PRIORITY-FIXES-SUMMARY.md` | 历史修复总结 | - |
| `HIGH-PRIORITY-FIXES-PHASE2-SUMMARY.md` | 历史修复总结 | - |

## 🔍 如何使用归档文档

### 查找特定技术细节

如果新文档中缺少某些特定的技术细节，可以在归档文档中查找：

```bash
# 搜索特定关键词
grep -r "关键词" docs/archived/
```

### 追溯开发历史

归档文档记录了项目的演进过程，可用于：
- 了解某个功能的开发背景
- 查看问题的解决方案历史
- 理解架构决策的原因

### 参考实现细节

某些归档文档包含详细的实现说明，可作为：
- 类似功能开发的参考
- 问题排查的线索
- 性能优化的思路

## ⚠️ 注意事项

1. **优先查阅新文档** - 归档文档可能包含过时信息
2. **版本差异** - 归档文档反映的是历史版本的状态
3. **仅供参考** - 归档文档不再维护更新

## 📚 新文档体系

完整的新文档体系请查看：

- [项目主文档](../../README.md)
- [架构文档](../architecture/)
- [开发指南](../guides/)
- [部署文档](../deployment/)
- [组件文档](../components/)

## 🗂️ 文档历史

| 日期 | 操作 | 说明 |
|------|------|------|
| 2024-11 | 文档整理 | 创建新的文档体系，归档旧文档 |

---

**维护说明**: 此目录不再进行主动维护，所有新内容请添加到新文档体系中。

