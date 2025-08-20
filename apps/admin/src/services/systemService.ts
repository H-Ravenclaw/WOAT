import httpClient from '@shared/core/http';

export interface MenuItem {
  id: string;
  name: string;
  path: string;
  icon?: string;
  children?: MenuItem[];
  parentId?: string;
  sort: number;
  type: 'menu' | 'button';
  permission?: string;
}

export interface UserInfo {
  id: string;
  username: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
  permissions: string[];
}

export interface SystemInitResponse {
  user: UserInfo;
  menus: MenuItem[];
  permissions: string[];
}

export const systemService = {
  // 获取用户信息 - 匹配原项目接口
  async getUserInfo(): Promise<UserInfo> {
    return httpClient.get<UserInfo>('/core/admin/detail')
  },

  // 获取菜单列表 - 匹配原项目接口
  async getMenus(): Promise<MenuItem[]> {
    return httpClient.get<MenuItem[]>('/core/menu/bars')
  },

  // 获取权限列表 - 匹配原项目接口
  async getPermissions(): Promise<string[]> {
    return httpClient.get<string[]>('/core/menu/permissions')
  },

  // 系统初始化 - 获取用户信息、菜单和权限
  async initSystem(): Promise<SystemInitResponse> {
    const [userInfo, menus, permissions] = await Promise.all([
      this.getUserInfo(),
      this.getMenus(),
      this.getPermissions(),
    ])

    return {
      user: userInfo,
      menus,
      permissions,
    }
  },

  // 退出登录 - 匹配原项目接口
  async logout(): Promise<void> {
    return httpClient.post('/core/logout')
  },
};
