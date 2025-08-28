import React from 'react';
import { Layout, Menu, Button, Avatar, Dropdown, type MenuProps } from 'antd';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { logoutAndRedirect } from '@shared';
import { systemService } from '@/services/systemService';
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
  const { user, menus, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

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

  // 将后端菜单转换为 Ant Design 菜单格式
  type RawMenu = { path: string; name: string; icon?: unknown; children?: RawMenu[] };
  const convertMenuItems = (menuList: RawMenu[]): NonNullable<MenuProps['items']> => {
    return menuList.map((menu) => ({
      key: menu.path,
      icon: menu.icon ? React.createElement(DashboardOutlined) : <DashboardOutlined />,
      label: menu.name,
      children: menu.children ? convertMenuItems(menu.children) : undefined,
    }));
  };

  const menuItems = menus.length > 0 ? convertMenuItems(menus) : defaultMenuItems;

  const handleMenuClick = ({ key }: { key: string }) => {
    navigate(key);
  };

  const handleLogout = async () => {
    try { await systemService.logout(); } catch {}
    logout();
    logoutAndRedirect();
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
    <Layout className={styles.layout}>
      <Sider trigger={null} collapsible collapsed={collapsed} className={styles.sider}>
        <div className={styles.logo}>
          <h2>{collapsed ? 'IoT' : 'IoT 管理平台'}</h2>
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={handleMenuClick}
        />
      </Sider>
      <Layout>
        <Header className={styles.header}>
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
            className={styles.trigger}
          />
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
          <div className={styles.breadcrumbContainer}>
            <Breadcrumb />
          </div>
          <div className={styles.pageContent}>
            <Outlet />
          </div>
        </Content>
      </Layout>
    </Layout>
  );
};
