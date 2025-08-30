import React from 'react';
import { Layout, Menu, Button, Avatar, Dropdown, type MenuProps } from 'antd';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { logout as apiLogout } from '@shared';
import {
  DashboardOutlined,
  UserOutlined,
  SettingOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  AppstoreOutlined,
} from '@ant-design/icons';
import { useAuthStore } from '@/stores/authStore';
import { Breadcrumb } from '@/components/navigation/Breadcrumb';
import styles from './AppLayout.module.scss';

const { Header, Sider, Content } = Layout;

export const AppLayout: React.FC = () => {
  const [collapsed, setCollapsed] = React.useState(false);
  const [openKeys, setOpenKeys] = React.useState<string[]>([]); // 默认全收起
  const { user, logout, menus } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  // App title from env
  const appTitle = (import.meta as any).env?.VITE_APP_TITLE || '气象数据监测云平台'
  const appShortTitle = (import.meta as any).env?.VITE_APP_SHORT_TITLE || 'IoT'

  // 默认菜单项，如果没有从后端获取到菜单则使用
  const defaultMenuItems = [
    {
      key: '/dashboard',
      icon: <DashboardOutlined />,
      label: '仪表板',
    },
    {
      key: '/devices',
      icon: <AppstoreOutlined />,
      label: '设备管理',
      children: [
        {
          key: '/devices/list',
          label: '设备列表',
        },
      ],
    },
    {
      key: '/users',
      icon: <UserOutlined />,
      label: '用户管理',
      children: [
        {
          key: '/users/list',
          label: '用户列表',
        },
      ],
    },
    {
      key: '/settings',
      icon: <SettingOutlined />,
      label: '系统设置',
    },
  ];

  // 将后端菜单转换为 Ant Design 菜单格式（兼容后端字段：url/name/children，children 可能为 null）
  type RawMenu = { id?: string | number; path?: string; url?: string; name: string; icon?: string; children?: RawMenu[] | null };

  // 规则：隐藏“历史数据”及历史相关路径
  const shouldHide = (menu: RawMenu) => {
    const name = (menu.name || ''); // 中文不变更大小写
    const lowName = name.toLowerCase();
    const path = ((menu.path ?? menu.url) || '').toLowerCase();
    return name === '历史数据' || lowName.includes('history') || path.includes('/history') || path.includes('/historical');
  };


  const convertNode = (menu: RawMenu, parentRoot?: string): NonNullable<MenuProps['items']> => {
    if (shouldHide(menu)) return [];
    const path = (menu.path ?? menu.url ?? '').trim();
    const isGroup = !path || path === '#';
    const key = isGroup ? `group:${menu.id ?? menu.name}` : path;
    const kids = Array.isArray(menu.children) ? menu.children : [];
    const getLocalRoot = (k: string) => {
      if (!k) return k;
      if (k.startsWith('/')) {
        const parts = k.split('/').filter(Boolean);
        return parts.length > 0 ? `/${parts[0]}` : k;
      }
      return k; // group:* 直接作为根
    };
    const currentRoot = parentRoot ?? getLocalRoot(key);

    const baseItem: any = {
      key,
      // TODO: 可根据后端 icon 字符串映射到具体图标，这里先统一占位
      icon: <DashboardOutlined />,
      label: menu.name,
    };

    // “工业网关设备”：渲染为分组，子项为叶子
    if (menu.name === '工业网关设备') {
      // 强制其子项为叶子项（与彼此平级）
      const leafChildren = kids.map((child) => {
        if (!child) return null;
        const cPath = (child.path ?? child.url ?? '').trim();
        const cIsGroup = !cPath || cPath === '#';
        const cKey = cIsGroup ? `group:${child.id ?? child.name}` : cPath;
        return {
          key: cKey,
          icon: <DashboardOutlined />,
          label: child.name,
        } as any;
      }).filter(Boolean) as any[];
      // 渲染为分组：不可点击、常显、不可折叠
      return [{ ...baseItem, type: 'group', children: leafChildren } as any];
    }

    if (isGroup) {
      // 分组保持层级
      const children = kids.flatMap(child => convertNode(child, currentRoot));
      return [{ ...baseItem, children }];
    }

    // 常规：保持子级嵌套
    const children = kids.length ? kids.flatMap(child => convertNode(child, currentRoot)) : undefined;
    return [{ ...baseItem, children }];
  };

  const convertMenuItems = (menuList: RawMenu[]): NonNullable<MenuProps['items']> => {
    return menuList.flatMap(menu => convertNode(menu));
  };

  // 将服务端菜单转换为 Ant Design 菜单，若为空则回退到默认菜单
  const serverMenuItems = React.useMemo(() => {
    // 兼容后端返回为 { data: MenuItem[] } 或直接为 MenuItem[] 的场景
    const raw = (menus && (Array.isArray(menus) ? menus : (menus as any)?.data)) || [];
    if (!Array.isArray(raw) || raw.length === 0) return [] as NonNullable<MenuProps['items']>;
    try {
      return convertMenuItems(raw as any);
    } catch (_e) {
      return [] as NonNullable<MenuProps['items']>;
    }
  }, [menus]);

  const mergedItems: NonNullable<MenuProps['items']> =
    (serverMenuItems && (serverMenuItems as any[]).length > 0)
      ? serverMenuItems
      : [...defaultMenuItems];

  // 顶级菜单 key 列表（用于手风琴判断）
  const topLevelKeys = React.useMemo(() => {
    const keys: string[] = [];
    (mergedItems as any[]).forEach((it: any) => {
      if (it && typeof it.key === 'string') keys.push(it.key);
    });
    return keys;
  }, [mergedItems]);

  // 仅限制根级手风琴：同一根下允许多层级同时展开
  const getRootKey = React.useCallback((key: string) => {
    if (!key) return key;
    if (key.startsWith('/')) {
      const parts = key.split('/').filter(Boolean); // ['devices','gateway','list']
      return parts.length > 0 ? `/${parts[0]}` : key; // '/devices'
    }
    // 对于 'group:xxx'，将整个 key 作为根，避免不同 group 视为同一根
    return key;
  }, []);

  const onOpenChange = (keys: string[]) => {
    // 与 demo 对齐：只在顶级菜单被切换时，强制手风琴（仅保留一个顶级）。
    const latestOpenKey = keys.find(k => !openKeys.includes(k));
    if (!latestOpenKey) {
      setOpenKeys(keys);
      return;
    }
    if (topLevelKeys.includes(latestOpenKey)) {
      setOpenKeys(latestOpenKey ? [latestOpenKey] : []);
    } else {
      setOpenKeys(keys);
    }
  };

  // 折叠时清空；展开时根据当前路径初始化父级展开
  React.useEffect(() => {
    if (collapsed) {
      setOpenKeys([]);
      return;
    }
    const path = location.pathname || '';
    if (typeof path === 'string' && path.startsWith('/')) {
      const segments = path.split('/').filter(Boolean); // ['devices','gateway','list']
      const parents: string[] = [];
      for (let i = 0; i < segments.length - 1; i++) {
        parents.push('/' + segments.slice(0, i + 1).join('/'));
      }
      // 仅保留与当前路径同根的展开项
      const root = parents[0] ? getRootKey(parents[0]) : getRootKey(path);
      let next = parents.filter(k => getRootKey(k) === root);
      setOpenKeys(next);
    }
  }, [collapsed, location.pathname, getRootKey]);

  const handleMenuClick = ({ key }: { key: string }) => {
    if (typeof key === 'string' && key.startsWith('/')) {
      // 导航
      navigate(key);
      // 维持手风琴：根据点击项的父级链只保留同根展开
      if (!collapsed) {
        const segments = key.split('/').filter(Boolean);
        const parents: string[] = [];
        for (let i = 0; i < segments.length - 1; i++) {
          parents.push('/' + segments.slice(0, i + 1).join('/'));
        }
        const root = parents[0] ? getRootKey(parents[0]) : getRootKey(key);
        const next = parents.filter(k => getRootKey(k) === root);
        setOpenKeys(next);
      }
    }
  };

  const handleLogout = async () => {
    // 清本地状态后，使用共享 cookie 版登出（调用后会重定向至登录页）
    logout();
    await apiLogout();
  };

  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: '个人资料',
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: '设置',
    },
    {
      type: 'divider' as const,
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: handleLogout,
    },
  ];

  return (
    <Layout className={`${styles.layout} ${collapsed ? styles.collapsed : ''}`}>
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        className={styles.sider}
      >
        <div className={styles.logo}>
          <h2>{collapsed ? appShortTitle : appTitle}</h2>
        </div>
        <Menu
          theme="light"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={mergedItems}
          openKeys={openKeys}
          onOpenChange={onOpenChange}
          onClick={handleMenuClick}
          style={{ height: 'calc(100vh - 64px - 32px)', borderRight: '1px solid rgba(255,255,255,.1)' }}
        />
      </Sider>
      <Layout>
        <Header className={styles.header}>
          <div className={styles.headerLeft}>
            <Button
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed(!collapsed)}
              className={styles.trigger}
            />
            <div className={styles.breadcrumbContainer}>
              <Breadcrumb />
            </div>
          </div>
          <div className={styles.headerRight}>
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <div className={styles.userInfo}>
                <Avatar 
                  src={user?.avatar} 
                  icon={<UserOutlined />} 
                />
                <span className={styles.username}>
                  {user?.name || user?.username || '用户'}
                </span>
              </div>
            </Dropdown>
          </div>
        </Header>
        <Content className={styles.content}>
          <div id="content-root" className={styles.pageContent}>
            <Outlet />
          </div>
        </Content>
      </Layout>
    </Layout>
  );
};
