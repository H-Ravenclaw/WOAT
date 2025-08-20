import React from 'react';
import { Breadcrumb as AntBreadcrumb } from 'antd';
import { Link, useLocation } from 'react-router-dom';
import { HomeOutlined } from '@ant-design/icons';

interface BreadcrumbItem {
  title: string;
  path?: string;
}

const routeMap: Record<string, string> = {
  '/dashboard': '仪表板',
  '/devices': '设备管理',
  '/devices/list': '设备列表',
  '/users': '用户管理',
  '/users/list': '用户列表',
  '/settings': '系统设置',
};

export const Breadcrumb: React.FC = () => {
  const location = useLocation();
  const pathSnippets = location.pathname.split('/').filter(i => i);

  const breadcrumbItems: BreadcrumbItem[] = [
    {
      title: '首页',
      path: '/dashboard',
    },
  ];

  let currentPath = '';
  pathSnippets.forEach((snippet) => {
    currentPath += `/${snippet}`;
    const title = routeMap[currentPath];
    // 避免重复添加首页(/dashboard)
    if (title && currentPath !== '/dashboard') {
      breadcrumbItems.push({
        title,
        path: currentPath,
      });
    }
  });

  const items = breadcrumbItems.map((item, index) => {
    const isLast = index === breadcrumbItems.length - 1;
    
    if (index === 0) {
      return {
        key: item.path || 'home',
        title: item.path ? (
          <Link to={item.path}>
            <HomeOutlined />
            <span style={{ marginLeft: 4 }}>{item.title}</span>
          </Link>
        ) : (
          <>
            <HomeOutlined />
            <span style={{ marginLeft: 4 }}>{item.title}</span>
          </>
        ),
      };
    }

    return {
      key: item.path || `item-${index}`,
      title: !isLast && item.path ? (
        <Link to={item.path}>{item.title}</Link>
      ) : (
        item.title
      ),
    };
  });

  return <AntBreadcrumb items={items} />;
};
