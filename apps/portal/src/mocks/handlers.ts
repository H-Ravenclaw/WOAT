import { http, HttpResponse } from 'msw'

// Minimal example handlers for portal
const json = <T,>(data: T, init?: number | ResponseInit) => HttpResponse.json(data as any, init as any)

export const handlers = [
  http.get('/portal/health', async () => json({ ok: true })),
  // --- Screen page mocks ---
  http.get('/iot/index/numCount', async () =>
    json({ code: 200, data: { deviceTotal: 128, deviceOnline: 96 } })
  ),
  http.get('/iot/index/latestWarns', async () =>
    json({ code: 200, data: [
      { id: 1, message: '温度超阈值', time: '2025-09-01 10:12:35' },
      { id: 2, message: '湿度传感器离线', time: '2025-09-01 09:58:10' },
      { id: 3, message: '功率波动异常', time: '2025-09-01 09:21:03' },
    ] })
  ),
  http.get('/iot/index/countDataWithLastMonth', async ({ request }) => {
    const url = new URL(request.url)
    const names = url.searchParams.get('deviceNames') || ''
    // produce 30 days of synthetic data
    const days = Array.from({ length: 30 }, (_, i) => ({
      day: i + 1,
      deviceNames: names,
      temperature: 20 + Math.sin(i / 5) * 6 + Math.random() * 2,
      humidity: 40 + Math.cos(i / 4) * 15 + Math.random() * 5,
    }))
    return json({ code: 200, data: days })
  }),

  // new: device view
  http.get('/iot/device/view', async () => json({ code: 200, data: null, records: [
    { id: 'dev-1', uid: 'uid-1', name: '站点一#子设备', productName: '智能微站', deviceType: 'Child', status: 'online' },
  ] })),
  // new: panels detail
  http.get('/iot/panels/detail', async ({ request }) => {
    const url = new URL(request.url)
    const deviceId = url.searchParams.get('deviceId') || 'dev-1'
    const attrs = [
      { field: 'ys1', name: '温度', unit: '°C', value: (22 + Math.random() * 4).toFixed(1) },
      { field: 'ys2', name: '湿度', unit: '%', value: (40 + Math.random() * 10).toFixed(1) },
      { field: 'pm25', name: 'PM2.5', unit: 'μg/m³', value: (10 + Math.random() * 20).toFixed(0) },
      { field: 'wind', name: '风速', unit: 'm/s', value: (1 + Math.random() * 4).toFixed(1) },
      { field: 'wd', name: '风向', unit: '°', value: (Math.random() * 360).toFixed(0) },
    ]
    return json({ code: 200, data: { deviceId }, attrs })
  }),
  // new: collect data page list
  http.get('/iot/collectData/pageList', async ({ request }) => {
    const url = new URL(request.url)
    const uid = url.searchParams.get('uid') || 'uid-1'
    const size = Number(url.searchParams.get('size') || '100')
    const end = Date.now()
    const start = end - 24 * 60 * 60 * 1000
    const step = Math.max(1, Math.floor((end - start) / size))
    const records = [] as any[]
    for (let t = start; t <= end; t += step) {
      records.push({
        time: new Date(t).toISOString(),
        temperature: 20 + Math.sin(t / 3.6e6) * 5 + Math.random() * 2,
        humidity: 45 + Math.cos(t / 3.6e6) * 15 + Math.random() * 3,
      })
    }
    return json({ code: 200, data: { current: 1, size, total: records.length, records } })
  }),
  // new: model key point
  http.get('/iot/modelApi/getSize', async ({ request }) => {
    const url = new URL(request.url)
    const uid = url.searchParams.get('uid') || 'uid-1'
    return json({ code: 200, data: 'kp-1' })
  }),
]
