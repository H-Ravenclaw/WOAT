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
  http.get('/iot/device/view', async () => json({ 
    code: 200, 
    data: { 
      records: [
        { id: 'dev-1', uid: 'uid-1', name: '站点一#子设备', productName: '智能微站', deviceType: 'Child', status: 'online' },
      ]
    }
  })),
  // new: panels detail
  http.get('/iot/panels/detail', async ({ request }) => {
    const url = new URL(request.url)
    const deviceId = url.searchParams.get('deviceId') || 'dev-1'
    const attrs = [
      { field: 'jk022', name: '电压', unit: 'V', value: (220 + Math.random() * 20).toFixed(1) },
      { field: 'jk023', name: '湿度', unit: '%', value: (40 + Math.random() * 10).toFixed(1) },
      { field: 'jk024', name: '电流', unit: 'A', value: (10 + Math.random() * 5).toFixed(1) },
      { field: 'jk025', name: '温度', unit: '°C', value: (22 + Math.random() * 4).toFixed(1) },
      { field: 'pm25', name: 'PM2.5', unit: 'μg/m³', value: (10 + Math.random() * 20).toFixed(0) },
    ]
    return json({ 
      code: 200, 
      data: { 
        deviceId,
        attrs
      }, 
      message: "操作成功"
    })
  }),
  // new: collect data statistics (24-hour trend data)
  http.get('/iot/collectData/statistics', async ({ request }) => {
    const url = new URL(request.url)
    const uid = url.searchParams.get('uid') || 'uid-1'
    const field = url.searchParams.get('field') || 'jk022'
    const beginTime = url.searchParams.get('beginTime')
    const endTime = url.searchParams.get('endTime')
    
    // Generate 24 hours of mock data
    const data = []
    const now = new Date()
    const startTime = new Date(now.getTime() - 24 * 60 * 60 * 1000) // 24 hours ago
    
    for (let i = 0; i < 24; i++) {
      const time = new Date(startTime.getTime() + i * 60 * 60 * 1000) // Every hour
      const baseValue = field === 'jk022' ? 220 : field === 'jk023' ? 45 : 25
      const variation = Math.sin(i * Math.PI / 12) * 10 + Math.random() * 5
      
      data.push({
        unit: field === 'jk022' ? 'V' : field === 'jk023' ? '%' : '°C',
        fieldName: field === 'jk022' ? '电压' : field === 'jk023' ? '湿度' : '温度',
        address: `addr_${field}`,
        field: field,
        time: time.toISOString().slice(0, 19).replace('T', ' '),
        deviceName: 'A041022',
        averValue: Number((baseValue + variation).toFixed(1))
      })
    }
    
    return json({ 
      code: 200, 
      data: data
    })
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
        collectTime: new Date(t).toISOString(),
        record: [
          { address: 'addr1', fieldName: 'temperature', value: (20 + Math.sin(t / 3.6e6) * 5 + Math.random() * 2).toFixed(1) },
          { address: 'addr2', fieldName: 'humidity', value: (45 + Math.cos(t / 3.6e6) * 15 + Math.random() * 3).toFixed(1) },
        ]
      })
    }
    return json({ 
      code: 200, 
      data: { 
        current: 1, 
        size, 
        total: records.length, 
        pages: Math.ceil(records.length / size),
        records 
      } 
    })
  }),
  // new: model key point
  http.get('/iot/modelApi/getSize', async ({ request }) => {
    const url = new URL(request.url)
    const uid = url.searchParams.get('uid') || 'uid-1'
    return json({ code: 200, data: 'kp-1' })
  }),
  // new: export collect data
  http.get('/iot/collectData/export', async ({ request }) => {
    const url = new URL(request.url)
    const uid = url.searchParams.get('uid') || 'uid-1'
    const startTime = url.searchParams.get('startTime') || ''
    const endTime = url.searchParams.get('endTime') || ''
    
    // Generate mock CSV data
    const csvContent = `时间,温度(°C),湿度(%),PM2.5(μg/m³),风速(m/s),风向(°)
2025-09-05 10:00:00,22.5,45.2,12,2.1,180
2025-09-05 10:01:00,22.7,45.8,13,2.3,185
2025-09-05 10:02:00,22.3,44.9,11,1.9,175`
    
    return new Response(csvContent, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': 'attachment; filename="iot-data-export.csv"'
      }
    })
  }),
]
