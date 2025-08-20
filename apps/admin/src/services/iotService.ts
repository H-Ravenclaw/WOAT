import httpClient from '@shared/core/http'

// IoT 相关接口服务 - 参考 iot-front 项目
export const iotService = {
  // 首页统计接口
  index: {
    // 数量统计
    async getNumCount() {
      return httpClient.get('/iot/index/numCount')
    },

    // 产品设备数量统计
    async getProductDeviceCount() {
      return httpClient.get('/iot/index/productDeviceCount')
    },

    // 设备类型数量统计
    async getDeviceTypeCount() {
      return httpClient.get('/iot/index/deviceTypeCount')
    },

    // 最近一个月数据统计
    async getCountDataWithLastMonth(deviceNames: string) {
      return httpClient.get(`/iot/index/countDataWithLastMonth?deviceNames=${encodeURIComponent(deviceNames)}`)
    },

    // 最新告警
    async getLatestWarns() {
      return httpClient.get('/iot/index/latestWarns')
    },
  },

  // 设备管理
  device: {
    // 根据租户ID获取设备列表
    async getListByTenantId() {
      return httpClient.get('/iot/device/listBytTenantId')
    },

    // 设备连接/断开
    async connect(action: 'online' | 'offline') {
      return httpClient.post(`/iot/device/connect/${action}`)
    },
  },

  // 产品管理
  product: {
    // 获取产品列表
    async getList() {
      return httpClient.get('/iot/product/list')
    },
  },

  // PLC 设备管理
  plc: {
    // 获取产品列表
    async getProducts(deviceType?: string) {
      const params = deviceType ? `?deviceType=${deviceType}` : ''
      return httpClient.get(`/iot/plc/products${params}`)
    },

    // 查看设备
    async view(params?: any) {
      const query = params ? `?${new URLSearchParams(params).toString()}` : ''
      return httpClient.get(`/iot/plc/view${query}`)
    },

    // 保存或更新设备
    async saveOrUpdate(data: any) {
      return httpClient.post('/iot/plc/saveOrUpdate', data)
    },

    // 编辑设备
    async edit(id: string) {
      return httpClient.get(`/iot/plc/edit?id=${id}`)
    },

    // 删除设备
    async delete(id: string) {
      return httpClient.delete(`/iot/plc/del?id=${id}`)
    },
  },

  // 设备分组
  deviceGroup: {
    // 获取分组树
    async getTree(productId?: string) {
      const params = productId ? `?productId=${productId}` : ''
      return httpClient.get(`/iot/deviceGroup/tree${params}`)
    },
  },

  // 信号点位
  signal: {
    // 根据产品ID获取信号列表
    async getListByProductIds(params: { productIds?: string; name?: string }) {
      const query = new URLSearchParams()
      if (params.productIds) query.append('productIds', params.productIds)
      if (params.name) query.append('name', params.name)
      return httpClient.get(`/iot/signal/listByProductIds?${query.toString()}`)
    },
  },

  // 点位分组
  pointGroup: {
    // 查看点位分组
    async view(params?: any) {
      const query = params ? `?${new URLSearchParams(params).toString()}` : ''
      return httpClient.get(`/iot/pointGroup/view${query}`)
    },

    // 新增点位分组
    async add() {
      return httpClient.get('/iot/pointGroup/add')
    },

    // 编辑点位分组
    async edit(id: string) {
      return httpClient.get(`/iot/pointGroup/edit?id=${id}`)
    },

    // 保存或更新点位分组
    async saveOrUpdate(data: any) {
      return httpClient.post('/iot/pointGroup/saveOrUpdate', data)
    },

    // 删除点位分组
    async delete(id: string) {
      return httpClient.delete(`/iot/pointGroup/del?id=${id}`)
    },
  },
}

export default iotService
