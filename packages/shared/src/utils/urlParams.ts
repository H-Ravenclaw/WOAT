/**
 * 从 URL 参数中解析设备名称列表
 * @param searchParams URLSearchParams 对象或查询字符串
 * @returns 解码后的设备名称数组
 */
export function parseDeviceNamesFromUrl(searchParams?: URLSearchParams | string): string[] {
  try {
    let params: URLSearchParams
    
    if (typeof searchParams === 'string') {
      params = new URLSearchParams(searchParams)
    } else if (searchParams instanceof URLSearchParams) {
      params = searchParams
    } else {
      // 处理 hash 路由：参数可能在 hash 后面
      let searchString = window.location.search
      
      // 如果正常查询字符串为空，检查 hash 中是否有参数
      if (!searchString && window.location.hash) {
        const hashParts = window.location.hash.split('?')
        if (hashParts.length > 1) {
          searchString = '?' + hashParts.slice(1).join('?')
        }
      }
      
      params = new URLSearchParams(searchString)
    }
    
    const paramsValue = params.get('params')
    
    if (!paramsValue) {
      return []
    }
    
    // 使用 atob(decodeURIComponent()) 解码
    const decodedUri = decodeURIComponent(paramsValue)
    const decoded = atob(decodedUri)
    
    // 用逗号分隔并过滤空字符串
    const result = decoded.split(',').filter(name => name.trim().length > 0)
    
    return result
  } catch (error) {
    console.error('Failed to parse device names from URL:', error)
    return []
  }
}

/**
 * 将设备名称数组编码为 URL 参数
 * @param deviceNames 设备名称数组
 * @returns 编码后的参数值
 */
export function encodeDeviceNamesToUrl(deviceNames: string[]): string {
  try {
    const joined = deviceNames.join(',')
    return encodeURIComponent(btoa(joined))
  } catch (error) {
    console.error('Failed to encode device names to URL:', error)
    return ''
  }
}
