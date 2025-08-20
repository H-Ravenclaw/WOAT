import { http, HttpResponse } from 'msw'

// Helpers
const json = <T,>(data: T, init?: number | ResponseInit) => HttpResponse.json(data as any, init as any)

// Mock data
const nowIso = () => new Date().toISOString()

const demoUser = {
  id: 'u_1',
  createdAt: nowIso(),
  updatedAt: nowIso(),
  username: 'demo',
  email: 'demo@example.com',
  name: 'Demo User',
  avatar: '',
  role: 'admin',
  status: 'active',
}

export const handlers = [
  // ---- Auth ----
  http.post('/core/login', async () => {
    return json({ user: demoUser, token: 'mock-token-demo', refreshToken: 'mock-refresh-token-demo' })
  }),
  http.post('/core/logout', async () => json({ success: true })),
  http.post('/auth/refresh', async () => json({ user: demoUser, token: 'mock-token-demo-refreshed' })),
  http.get('/core/admin/detail', async () => json(demoUser)),
  http.get('/core/menu/permissions', async () => json(['dashboard:export', 'device:view', 'device:edit'])),
  http.get('/core/menu/bars', async () =>
    json([
      { id: 'm_dashboard', name: '仪表板', path: '/dashboard', sort: 1, type: 'menu' },
      {
        id: 'm_devices',
        name: '设备管理',
        path: '/devices',
        sort: 2,
        type: 'menu',
        children: [
          { id: 'm_devices_list', name: '设备列表', path: '/devices', sort: 1, type: 'menu' },
        ],
      },
      {
        id: 'm_users',
        name: '用户管理',
        path: '/users',
        sort: 3,
        type: 'menu',
        children: [
          { id: 'm_users_list', name: '用户列表', path: '/users', sort: 1, type: 'menu' },
        ],
      },
    ])
  ),

  // ---- Devices (custom deviceService endpoints) ----
  http.get('/devices/stats', async () => json({ total: 23, online: 14, offline: 6, error: 2, maintenance: 1 })),
  http.get('/devices', async ({ request }: { request: Request }) => {
    const url = new URL(request.url)
    const page = Number(url.searchParams.get('page') || 1)
    const pageSize = Number(url.searchParams.get('pageSize') || 10)
    const total = 23
    const items = Array.from({ length: pageSize }, (_, i) => {
      const idx = (page - 1) * pageSize + i + 1
      return {
        id: `dev_${idx}`,
        name: `设备 ${idx}`,
        type: idx % 2 === 0 ? 'sensor' : 'gateway',
        status: idx % 3 === 0 ? 'offline' : 'online',
        lastSeen: nowIso(),
      }
    })
    return json({ total, items })
  }),

  // ---- IoT (from iotService) ----
  http.get('/iot/index/numCount', async () => json({ deviceCount: 120, productCount: 8, onlineCount: 85, alertCount: 3 })),
  http.get('/iot/index/productDeviceCount', async () =>
    json([
      { productName: '温湿度传感器', deviceCount: 40 },
      { productName: '工业网关', deviceCount: 25 },
      { productName: '摄像头', deviceCount: 30 },
      { productName: '执行器', deviceCount: 25 },
    ])
  ),
  http.get('/iot/index/deviceTypeCount', async () =>
    json([
      { type: 'sensor', count: 60 },
      { type: 'gateway', count: 20 },
      { type: 'camera', count: 30 },
      { type: 'actuator', count: 10 },
    ])
  ),
  http.get('/iot/index/countDataWithLastMonth', async ({ request }: { request: Request }) => {
    const url = new URL(request.url)
    const deviceNames = url.searchParams.get('deviceNames') || '设备A,设备B'
    const names = deviceNames.split(',')
    const days = 30
    const today = new Date()
    const series = names.map((name) => ({
      name,
      data: Array.from({ length: days }, (_, i) => ({
        date: new Date(today.getTime() - (days - i) * 24 * 3600 * 1000).toISOString().slice(0, 10),
        value: Math.round(50 + 30 * Math.sin(i / 5) + Math.random() * 10),
      })),
    }))
    return json(series)
  }),
  http.get('/iot/index/latestWarns', async () =>
    json([
      { id: 'w1', deviceName: '设备 1', level: 'high', message: '温度过高', time: nowIso() },
      { id: 'w2', deviceName: '设备 7', level: 'medium', message: '心跳超时', time: nowIso() },
    ])
  ),

  http.get('/iot/device/listBytTenantId', async () =>
    json([
      { id: 'dev_1', name: '设备 1', type: 'sensor', status: 'online' },
      { id: 'dev_2', name: '设备 2', type: 'gateway', status: 'offline' },
    ])
  ),
  http.post('/iot/device/connect/:action', async ({ params }: { params: Record<string, string> }) => json({ success: true, action: params.action })),

  http.get('/iot/product/list', async () => json([
    { id: 'p1', name: '温湿度传感器', deviceCount: 40 },
    { id: 'p2', name: '工业网关', deviceCount: 25 },
  ])),

  http.get('/iot/plc/products', async ({ request }: { request: Request }) => {
    const url = new URL(request.url)
    const deviceType = url.searchParams.get('deviceType') || 'plc'
    return json([
      { id: 'pp1', name: 'PLC-A', deviceType },
      { id: 'pp2', name: 'PLC-B', deviceType },
    ])
  }),
  http.get('/iot/plc/view', async () => json({ id: 'plc_1', name: 'PLC Device', status: 'online' })),
  http.post('/iot/plc/saveOrUpdate', async ({ request }: { request: Request }) => {
    // @ts-ignore
    const body = await request.json().catch(() => ({}))
    return json({ success: true, id: (body && (body.id || 'plc_new')) || 'plc_new' })
  }),
  http.get('/iot/plc/edit', async ({ request }: { request: Request }) => {
    const url = new URL(request.url)
    const id = url.searchParams.get('id') || 'plc_1'
    return json({ id, name: 'PLC Device', status: 'online' })
  }),
  http.delete('/iot/plc/del', async ({ request }: { request: Request }) => {
    const url = new URL(request.url)
    const id = url.searchParams.get('id') || 'plc_1'
    return json({ success: true, id })
  }),

  http.get('/iot/deviceGroup/tree', async () => json([{ id: 'g1', name: '默认分组', children: [{ id: 'g1-1', name: '子分组' }] }])),

  http.get('/iot/signal/listByProductIds', async () => json([
    { id: 's1', name: '温度', unit: '℃' },
    { id: 's2', name: '湿度', unit: '%' },
  ])),

  http.get('/iot/pointGroup/view', async () => json({ id: 'pg1', name: '默认点位分组' })),
  http.get('/iot/pointGroup/add', async () => json({ success: true })),
  http.get('/iot/pointGroup/edit', async ({ request }: { request: Request }) => {
    const url = new URL(request.url)
    const id = url.searchParams.get('id') || 'pg1'
    return json({ id, name: '默认点位分组' })
  }),
  http.post('/iot/pointGroup/saveOrUpdate', async ({ request }: { request: Request }) => {
    // @ts-ignore
    const body = await request.json().catch(() => ({}))
    return json({ success: true, id: (body && (body.id || 'pg_new')) || 'pg_new' })
  }),
  http.delete('/iot/pointGroup/del', async ({ request }: { request: Request }) => {
    const url = new URL(request.url)
    const id = url.searchParams.get('id') || 'pg1'
    return json({ success: true, id })
  }),
]
