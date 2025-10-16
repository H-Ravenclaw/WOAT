import * as echarts from 'echarts/core'
import { 
  ChartConfigFactory, 
  LineChartConfig, 
  BarChartConfig, 
  PieChartConfig, 
  GaugeChartConfig,
  SeriesData,
  ChartTheme 
} from './types'
import { getTheme, ThemeName } from './themes'

export class EChartsConfigFactory implements ChartConfigFactory {
  private getBaseConfig(config: any, theme: ChartTheme): Partial<echarts.EChartsCoreOption> {
    // 统一保留小数位（默认 1 位）用于 tooltip 等
    const decimalPlaces = (config as any)?.decimalPlaces ?? 1

    return {
      backgroundColor: theme.backgroundColor,
      animation: config.animation !== false,
      grid: {
        left: 30,
        right: 30,
        top: 45,
        bottom: 40,
        ...config.grid
      },
      tooltip: {
        trigger: 'axis',
        backgroundColor: theme.tooltipBg,
        textStyle: { color: theme.textColor },
        // 若外部未提供 formatter，则使用统一的小数位格式化
        formatter: config?.tooltip?.formatter ?? ((params: any) => {
          const dp = decimalPlaces
          const list = Array.isArray(params) ? params : [params]
          const axisLabel = list[0]?.axisValueLabel ?? list[0]?.axisValue ?? ''
          const lines = list.map((p: any) => {
            const raw = Array.isArray(p.value) ? Number(p.value[1]) : Number(p.value)
            const vStr = Number.isFinite(raw) ? raw.toFixed(dp) : String(p.value)
            const seriesName = p.seriesName || p.name || '数据'
            return `${p.marker || ''}${seriesName}: ${vStr}`
          }).join('<br/>')
          return axisLabel ? `${axisLabel}<br/>${lines}` : lines
        }),
        ...config.tooltip
      },
      legend: {
        top: 10,
        textStyle: { color: theme.textColor },
        ...config.legend
      }
    }
  }

  createLineChart(config: LineChartConfig, data: SeriesData[]): echarts.EChartsCoreOption {
    // 获取主题 - 支持 ThemeName 或 ChartTheme 对象
    const theme = typeof config.theme === 'string' ? getTheme(config.theme as ThemeName) : (config.theme || getTheme())
    const baseConfig = this.getBaseConfig(config, theme)

    // 动态生成图例数据
    const legendData = data.map(series => series.name).filter(name => name && name.trim() !== '')

    // 统一的小时格式化：将标签解析为小时，显示为 “HH时”
    const hourFormatter = (val: any) => {
      try {
        if (typeof val === 'number') {
          // 可能是小时或时间戳
          if (val >= 0 && val <= 23) return `${val}时`
          const d = new Date(val)
          if (!isNaN(d.getTime())) return `${d.getHours()}时`
        }
        const s = String(val)
        // 优先匹配形如 HH 或 HH:MM
        const m = s.match(/\b(\d{1,2})(?::\d{2})?\b/)
        if (m) {
          const h = Math.max(0, Math.min(23, Number(m[1])))
          if (!isNaN(h)) return `${h}时`
        }
        // 尝试按日期解析
        const d2 = new Date(s)
        if (!isNaN(d2.getTime())) return `${d2.getHours()}时`
      } catch {}
      return String(val)
    }

    // 处理混合图表（上下两个独立坐标系）
    if ((config as any).series && Array.isArray((config as any).series)) {
      // 允许 IotChart 传入的样式/轴配置生效（并与主题统一）
      const passedXAxis = Array.isArray((config as any).xAxis) ? (config as any).xAxis : []
      const passedYAxis = Array.isArray((config as any).yAxis) ? (config as any).yAxis : []

      const mergedXAxis = [0,1].map((idx) => {
        const px: any = passedXAxis[idx] || {}
        return {
          ...px, // 先铺开传入配置，后面用统一样式覆盖关键键，避免被再次覆盖
          type: 'category',
          gridIndex: idx,
          data: data[idx]?.data.map(item => item.name) || [],
          // 下方坐标系的 x 轴默认在顶部
          ...(idx === 1 ? { position: 'top' } : {}),
          axisLabel: {
            color: theme.textColor,
            formatter: px.axisLabel?.formatter ?? ((config as any).axisLabelFormatter || hourFormatter),
            ...(px.axisLabel || {})
          },
          axisLine: {
            lineStyle: { color: theme.axisColor },
            ...(px.axisLine || {})
          }
        }
      })

      const mergedYAxis = [0,1].map((idx) => {
        const py: any = passedYAxis[idx] || {}
        return {
          type: 'value',
          gridIndex: idx,
          // 下方坐标系 y 轴反转
          ...(idx === 1 ? { inverse: true } : {}),
          // 先设置基础配置，再合并外部传入的配置，最后强制覆盖关键显示属性
          ...py,
          // 统一：显示 y 轴轴线与刻度
          axisLine: {
            show: true,
            lineStyle: { color: theme.axisColor, width: 1 },
            ...(py.axisLine || {})
          },
          axisTick: {
            show: true,
            lineStyle: { color: theme.axisColor },
            ...(py.axisTick || {})
          },
          axisLabel: {
            show: true,
            color: theme.textColor,
            fontSize: 12,
            ...(py.axisLabel || {})
          },
          splitLine: {
            show: true,
            lineStyle: { color: theme.gridColor, width: 1 },
            ...(py.splitLine || {})
          },
          // 强制确保这些关键属性不被外部覆盖
          show: true,
          position: 'left'
        }
      })

      const seriesStyle = Array.isArray((config as any).series) ? (config as any).series : []

      return {
        ...baseConfig,
        color: (config as any).color || (baseConfig as any).color,
        grid: Array.isArray((config as any).grid) ? (config as any).grid as any : [
          { left: 48, right: 30, top: 45, height: '40%', containLabel: true },
          { left: 48, right: 30, top: '58%', height: '35%', containLabel: true }
        ],
        legend: { ...(baseConfig as any).legend, ...((config as any).legend || {}), data: legendData.length ? legendData : undefined },
        xAxis: mergedXAxis as any,
        yAxis: mergedYAxis as any,
        dataZoom: (config as any).dataZoom,
        series: [0,1].map((idx) => ({
          name: data[idx]?.name,
          type: 'line',
          xAxisIndex: idx,
          yAxisIndex: idx,
          data: (data[idx]?.data || []).map(item => Number(item.value)),
          smooth: (seriesStyle[idx]?.smooth ?? true) as boolean,
          symbol: (seriesStyle[idx]?.symbol ?? 'circle') as any,
          symbolSize: (seriesStyle[idx]?.symbolSize ?? 4) as number,
          lineStyle: seriesStyle[idx]?.lineStyle,
          areaStyle: seriesStyle[idx]?.areaStyle,
          emphasis: seriesStyle[idx]?.emphasis,
          itemStyle: seriesStyle[idx]?.itemStyle
        }))
      }
    }

    // 处理关系图数据
    if (config.layout === 'force') {
      const nodes = data[0]?.data.slice(0, 20).map((item, index) => ({
        id: index,
        name: item.name,
        value: Number(item.value),
        x: Math.random() * 400,
        y: Math.random() * 300
      })) || []

      const links = nodes.slice(0, -1).map((_, index) => ({
        source: index,
        target: index + 1
      }))

      return {
        ...baseConfig,
        tooltip: { trigger: 'item' },
        series: [{
          type: 'graph',
          layout: 'force',
          data: nodes,
          links: links,
          roam: true,
          force: config.force || {
            repulsion: 100,
            gravity: 0.1,
            edgeLength: 30
          },
          label: {
            show: true,
            position: 'right',
            formatter: '{b}'
          },
          lineStyle: {
            color: 'source',
            curveness: 0.3
          }
        }]
      }
    }

    return {
      ...baseConfig,
      legend: {
        ...(baseConfig.legend || {}),
        data: legendData.length > 0 ? legendData : undefined
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: data[0]?.data.map(item => item.name) || [],
        axisLabel: {
          color: theme.textColor,
          formatter: (config as any).axisLabelFormatter || hourFormatter
        },
        axisLine: { lineStyle: { color: theme.axisColor } }
      },
      yAxis: {
        type: 'value',
        name: (config as any).yAxisName,
        nameLocation: 'end',
        nameGap: 10,
        nameTextStyle: { color: theme.secondaryColor },
        axisLabel: { color: theme.textColor },
        splitLine: { lineStyle: { color: theme.gridColor } }
      },
      series: data.map((series, index) => ({
        ...series,
        type: 'line',
        smooth: config.smooth !== false,
        showSymbol: config.showSymbol !== false,
        symbol: ((config as any).legendSymbolFilled === true) ? 'circle' : 'emptyCircle',
        symbolSize: (config as any)?.symbolSize ?? 4,
        data: series.data.map(item => Number(item.value)),
        lineStyle: { 
          color: index === 0 ? theme.primaryColor : theme.secondaryColor 
        },
        areaStyle: config.areaStyle ? {} : undefined,
        stack: config.stack,
        name: series.name
      }))
    }
  }

  createBarChart(config: BarChartConfig, data: SeriesData[]): echarts.EChartsCoreOption {
    const theme = typeof config.theme === 'string' ? getTheme(config.theme as ThemeName) : (config.theme || getTheme())
    const baseConfig = this.getBaseConfig(config, theme)

    const isHorizontal = (config as any).orientation === 'horizontal'
    const decimalPlaces = (config as any).decimalPlaces ?? 1

    const fields = (config as any)?.fields as string[] | undefined
    const isFieldsMulti = Array.isArray(fields) && fields.length > 1
    const isSingleSeriesMultiPoints = Array.isArray(data) && data.length === 1 && Array.isArray(data[0]?.data) && data[0].data.length > 1

    // 模式 A：多系列 + 单类目（开启时才使用）
    const enableMultiSeries = (config as any)?.multiSeries === true
    if (enableMultiSeries && isFieldsMulti && isSingleSeriesMultiPoints) {
      const categoryLabel = (config as any).categoryLabel || '当前'
      const points = data[0].data
      const legendData = points.map(p => p.name)
      const series = points.map((p, index) => ({
        name: p.name,
        type: 'bar',
        data: [Number(p.value)],
        realtimeSort: (config as any).realtimeSort === true && !isHorizontal ? true : false,
        label: (config as any).showValueLabel ? {
          show: true,
          position: isHorizontal ? 'right' : 'top',
          color: theme.textColor,
          formatter: (params: any) => {
            const v = Array.isArray(params.value) ? Number(params.value[1]) : Number(params.value)
            return isFinite(v) ? v.toFixed(decimalPlaces) : String(params.value)
          }
        } : undefined,
        itemStyle: {
          color: index === 0 ? theme.primaryColor : theme.secondaryColor
        },
        barWidth: (config as any).barWidth ?? config.barWidth,
        barGap: config.barGap,
        stack: config.stack
      }))

      return {
        ...baseConfig,
        grid: { ...(baseConfig as any).grid, right: 40, ...((config as any).grid || {}) },
        legend: { ...(baseConfig as any).legend, ...((config as any).legend || {}), data: legendData },
        xAxis: isHorizontal ? {
          type: 'value',
          axisLabel: { color: theme.textColor },
          splitLine: { lineStyle: { color: theme.gridColor } },
          axisLine: { lineStyle: { color: theme.axisColor } }
        } : {
          type: 'category',
          data: [categoryLabel],
          axisLabel: { color: theme.textColor },
          axisLine: { lineStyle: { color: theme.axisColor } }
        },
        yAxis: isHorizontal ? {
          type: 'category',
          data: [categoryLabel],
          axisLabel: { color: theme.textColor },
          axisLine: { lineStyle: { color: theme.axisColor } },
          splitLine: { show: false }
        } : {
          type: 'value',
          name: (config as any).yAxisName,
          nameLocation: 'end',
          nameGap: 10,
          nameTextStyle: { color: theme.secondaryColor },
          axisLabel: { color: theme.textColor },
          splitLine: { lineStyle: { color: theme.gridColor } }
        },
        series,
        animationDurationUpdate: (config as any).animationDurationUpdate ?? 800,
        animationEasingUpdate: (config as any).animationEasingUpdate ?? 'linear'
      }
    }

    // 模式 B：多系列 + 多类目（每个系列只在自己的类目位置有值，其余为 null）
    const enableLegendPerField = (config as any)?.legendPerField === true
    if (enableLegendPerField && isSingleSeriesMultiPoints) {
      const points = data[0].data
      const categories = points.map(p => p.name)
      const legendData = categories
      const series = points.map((p, i) => ({
        name: p.name,
        type: 'bar',
        data: categories.map((_, j) => (j === i ? Number(p.value) : null)),
        realtimeSort: false,
        label: (config as any).showValueLabel ? {
          show: true,
          position: isHorizontal ? 'right' : 'top',
          color: theme.textColor,
          formatter: (params: any) => {
            const v = Array.isArray(params.value) ? Number(params.value[1]) : Number(params.value)
            return isFinite(v) ? v.toFixed(decimalPlaces) : ''
          }
        } : undefined,
        itemStyle: {
          color: i === 0 ? theme.primaryColor : theme.secondaryColor
        },
        barWidth: (config as any).barWidth ?? config.barWidth,
        // 将所有系列堆叠在同一“槽位”，并消除组内间距，保证每个类目只有一个可见柱且与标签对齐
        stack: '__legend_per_field__',
        barGap: '-100%'
      }))

      return {
        ...baseConfig,
        // 为多字段条形图提供专门的tooltip
        tooltip: {
          ...(baseConfig.tooltip || {}),
          formatter: (params: any) => {
            const dp = decimalPlaces
            const list = Array.isArray(params) ? params : [params]
            // 过滤掉null值的数据项
            const validItems = list.filter((p: any) => p.value !== null && p.value !== undefined)
            if (validItems.length === 0) return ''
            
            const lines = validItems.map((p: any) => {
              const raw = Array.isArray(p.value) ? Number(p.value[1]) : Number(p.value)
              const vStr = Number.isFinite(raw) ? raw.toFixed(dp) : String(p.value)
              const seriesName = p.seriesName || p.name || '数据'
              // 如果值无效，不显示这一项
              if (!Number.isFinite(raw)) return ''
              // 尝试获取单位信息（如果有的话）
              const unit = p.data?.unit || ''
              const unitStr = unit ? ` ${unit}` : ''
              return `${p.marker || ''}${seriesName}: ${vStr}${unitStr}`
            }).filter(line => line).join('<br/>')
            return lines
          }
        },
        grid: { ...(baseConfig as any).grid, right: 40, ...((config as any).grid || {}) },
        legend: { ...(baseConfig as any).legend, ...((config as any).legend || {}), data: legendData },
        xAxis: isHorizontal ? {
          type: 'value',
          axisLabel: { color: theme.textColor },
          splitLine: { lineStyle: { color: theme.gridColor } },
          axisLine: { lineStyle: { color: theme.axisColor } }
        } : {
          type: 'category',
          data: categories,
          boundaryGap: true,
          axisLabel: { color: theme.textColor },
          axisLine: { lineStyle: { color: theme.axisColor } },
          axisTick: { alignWithLabel: true }
        },
        yAxis: isHorizontal ? {
          type: 'category',
          data: categories,
          boundaryGap: true,
          axisLabel: { color: theme.textColor },
          axisLine: { lineStyle: { color: theme.axisColor } },
          axisTick: { alignWithLabel: true },
          splitLine: { show: false }
        } : {
          type: 'value',
          name: (config as any).yAxisName,
          nameLocation: 'end',
          nameGap: 10,
          nameTextStyle: { color: theme.secondaryColor },
          axisLabel: { color: theme.textColor },
          splitLine: { lineStyle: { color: theme.gridColor } }
        },
        series,
        animationDurationUpdate: (config as any).animationDurationUpdate ?? 800,
        animationEasingUpdate: (config as any).animationEasingUpdate ?? 'linear'
      }
    }

    return {
      ...baseConfig,
      grid: { ...(baseConfig as any).grid, right: 40 },
      xAxis: isHorizontal ? {
        type: 'value',
        axisLabel: { color: theme.textColor },
        splitLine: { lineStyle: { color: theme.gridColor } },
        axisLine: { lineStyle: { color: theme.axisColor } }
      } : {
        type: 'category',
        data: data[0]?.data.map(item => item.name) || [],
        axisLabel: { 
          color: theme.textColor,
          formatter: (config as any).axisLabelFormatter || ((val: any) => {
            try {
              if (typeof val === 'number') {
                if (val >= 0 && val <= 23) return `${val}时`
                const d = new Date(val)
                if (!isNaN(d.getTime())) return `${d.getHours()}时`
              }
              const s = String(val)
              const m = s.match(/\b(\d{1,2})(?::\d{2})?\b/)
              if (m) {
                const h = Math.max(0, Math.min(23, Number(m[1])))
                if (!isNaN(h)) return `${h}时`
              }
              const d2 = new Date(s)
              if (!isNaN(d2.getTime())) return `${d2.getHours()}时`
            } catch {}
            return String(val)
          })
        },
        axisLine: { lineStyle: { color: theme.axisColor } }
      },
      yAxis: isHorizontal ? {
        type: 'category',
        data: data[0]?.data.map(item => item.name) || [],
        axisLabel: { color: theme.textColor },
        axisLine: { lineStyle: { color: theme.axisColor } },
        splitLine: { show: false }
      } : {
        type: 'value',
        name: (config as any).yAxisName,
        nameLocation: 'end',
        nameGap: 10,
        nameTextStyle: { color: theme.secondaryColor },
        axisLabel: { color: theme.textColor },
        splitLine: { lineStyle: { color: theme.gridColor } }
      },
      series: data.map((series, index) => ({
        ...series,
        name: series.name,
        type: 'bar',
        data: series.data.map(item => Number(item.value)),
        realtimeSort: (config as any).realtimeSort === true,
        label: (config as any).showValueLabel ? { 
          show: true, 
          position: isHorizontal ? 'right' : 'top', 
          color: theme.textColor, 
          formatter: (params: any) => {
            const v = Array.isArray(params.value) ? Number(params.value[1]) : Number(params.value)
            return isFinite(v) ? v.toFixed(decimalPlaces) : String(params.value)
          }
        } : undefined,
        itemStyle: { 
          color: index === 0 ? theme.primaryColor : theme.secondaryColor 
        },
        barWidth: (config as any).barWidth ?? config.barWidth,
        barGap: config.barGap,
        stack: config.stack
      })),
      animationDurationUpdate: (config as any).animationDurationUpdate ?? 800,
      animationEasingUpdate: (config as any).animationEasingUpdate ?? 'linear'
    }
  }

  createPieChart(config: PieChartConfig, data: SeriesData[]): echarts.EChartsCoreOption {
    const theme = typeof config.theme === 'string' ? getTheme(config.theme as ThemeName) : (config.theme || getTheme())
    const baseConfig = this.getBaseConfig(config, theme)

    return {
      ...baseConfig,
      color: config.roseType ? [
        {
          type: 'radial',
          x: 0.5, y: 0.5, r: 0.8,
          colorStops: [
            { offset: 0, color: 'rgba(255, 198, 107, 0.9)' },
            { offset: 0.7, color: 'rgba(207, 255, 34, 0.8)' },
            { offset: 1, color: 'rgba(230, 233, 30, 0.7)' }
          ]
        },
        {
          type: 'radial',
          x: 0.5, y: 0.5, r: 0.8,
          colorStops: [
            { offset: 0, color: 'rgba(255, 193, 7, 0.9)' },
            { offset: 0.7, color: 'rgba(255, 152, 0, 0.8)' },
            { offset: 1, color: 'rgba(255, 87, 34, 0.7)' }
          ]
        },
        {
          type: 'radial',
          x: 0.5, y: 0.5, r: 0.8,
          colorStops: [
            { offset: 0, color: 'rgba(45, 235, 51, 0.9)' },
            { offset: 0.7, color: 'rgba(138, 210, 102, 0.8)' },
            { offset: 1, color: 'rgba(205, 220, 57, 0.7)' }
          ]
        },
        {
          type: 'radial',
          x: 0.5, y: 0.5, r: 0.8,
          colorStops: [
            { offset: 0, color: 'rgba(41, 190, 249, 0.9)' },
            { offset: 0.7, color: 'rgba(39, 94, 176, 0.8)' },
            { offset: 1, color: 'rgba(233, 30, 99, 0.7)' }
          ]
        },
        {
          type: 'radial',
          x: 0.5, y: 0.5, r: 0.8,
          colorStops: [
            { offset: 0, color: 'rgba(0, 188, 212, 0.9)' },
            { offset: 0.7, color: 'rgba(0, 150, 136, 0.8)' },
            { offset: 1, color: 'rgba(76, 175, 80, 0.7)' }
          ]
        }
      ] : undefined,
      series: [{
        name: data[0]?.name || 'Pie Chart',
        type: 'pie',
        radius: config.radius || '80%',
        roseType: config.roseType,
        data: data[0]?.data.map(item => ({
          name: item.name,
          value: Number(item.value)
        })) || [],
        itemStyle: {
          borderRadius: config.roseType ? 8 : 4,
          borderColor: theme.backgroundColor,
          borderWidth: 2
        },
        label: {
          show: true,
          position: config.roseType ? 'outside' : 'inside',
          color: config.roseType ? '#ffffff' : theme.textColor,
          fontSize: config.roseType ? 12 : 11,
          fontWeight: config.roseType ? 'bold' : 'normal',
          formatter: config.roseType ? '{value|{c}}\n{name|{b}}' : '{b}: {c} ({d}%)',
          textShadow: config.roseType ? '0 0 12px rgba(22, 180, 255, 0.8), 0 0 24px rgba(22, 180, 255, 0.4)' : 'none',
          rich: config.roseType ? {
            value: {
              fontSize: 16,
              fontWeight: 'bold',
              color: '#22b4ff',
              textShadow: '0 0 8px rgba(22, 180, 255, 1), 0 0 16px rgba(22, 180, 255, 0.6)',
              backgroundColor: 'rgba(10, 16, 36, 0.8)',
              borderColor: 'rgba(22, 180, 255, 0.4)',
              borderWidth: 1,
              borderRadius: 4,
              padding: [2, 10, 2, 10]
            },
            name: {
              fontSize: 12,
              fontWeight: 'normal',
              color: '#b9ecff',
              textShadow: '0 0 4px rgba(22, 180, 255, 0.3)'
            }
          } : undefined
        },
        labelLine: {
          show: config.roseType,
          length: 15,
          length2: 25,
          smooth: false,
          lineStyle: {
            color: 'rgba(22, 180, 255, 0.8)',
            width: 2,
            type: 'solid'
          }
        },
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }]
    }
  }

  createGaugeChart(config: GaugeChartConfig, value: number): echarts.EChartsCoreOption {
    const theme = typeof config.theme === 'string' ? getTheme(config.theme as ThemeName) : (config.theme || getTheme())

    return {
      backgroundColor: theme.backgroundColor,
      series: [{
        type: 'gauge',
        startAngle: config.startAngle || 180,
        endAngle: config.endAngle || 0,
        min: config.min || 0,
        max: config.max || 100,
        splitNumber: config.splitNumber || 5,
        itemStyle: {
          color: theme.primaryColor,
          shadowColor: `${theme.primaryColor}45`,
          shadowBlur: 10,
          shadowOffsetX: 2,
          shadowOffsetY: 2
        },
        progress: {
          show: true,
          roundCap: true,
          width: 12
        },
        pointer: {
          icon: 'path://M2090.36389,615.30999 L2090.36389,615.30999 C2091.48372,615.30999 2092.40383,616.194028 2092.44859,617.312956 L2096.90698,728.755929 C2097.05155,732.369577 2094.2393,735.416212 2090.62566,735.56078 C2090.53845,735.564269 2090.45117,735.566014 2090.36389,735.566014 L2090.36389,735.566014 C2086.74736,735.566014 2083.81557,732.63423 2083.81557,729.017692 C2083.81557,728.930412 2083.81732,728.84314 2083.82081,728.755929 L2088.2792,617.312956 C2088.32396,616.194028 2089.24407,615.30999 2090.36389,615.30999 Z',
          length: '55%',
          width: 10,
          offsetCenter: [0, '5%']
        },
        axisLine: {
          roundCap: true,
          lineStyle: { width: 12 }
        },
        axisTick: {
          splitNumber: 2,
          lineStyle: { width: 1, color: theme.secondaryColor }
        },
        splitLine: {
          length: 10,
          lineStyle: { width: 1, color: theme.secondaryColor }
        },
        axisLabel: {
          distance: 16,
          color: theme.secondaryColor,
          fontSize: 12,
          fontWeight: 'bolder'
        },
        title: { show: false },
        detail: {
          backgroundColor: '#fff',
          borderColor: '#999',
          borderWidth: 2,
          width: '140%',
          lineHeight: 34,
          height: 34,
          borderRadius: 8,
          offsetCenter: ['-200%', '-70%'],
          valueAnimation: true,
          formatter: (val: number) => `{value|${val.toFixed(1)}}{unit|${config.unit || ''}}`,
          rich: {
            value: { fontSize: 36, fontWeight: 'bolder', color: '#777' },
            unit: { fontSize: 16, color: '#999', padding: [0, 0, -20, 10] }
          }
        },
        data: [{ value: Number(value) }]
      }]
    }
  }
}

// 导出单例实例
export const chartConfigFactory = new EChartsConfigFactory()
