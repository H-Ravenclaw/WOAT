import { useEffect, useState, Fragment, useMemo } from "react";
import { useIotDeviceManager, useIotChartsData, useWeatherData, useRealtimeCompareDataInjector } from "@shared/hooks";
import { useHistoryRecordsController } from "@shared/hooks";
import { IotChart } from "@shared/charts";
import HistoryRecordsModal from "@/components/HistoryRecordsModal";
import Header from "@/pages/screens/Routine/a/ui/header";
import SVGDeviceStatus from "./left/svg/deviceStatus";
import SVGTemperature from "./right/svg/realtimeItem";
import { Temperature, Humidity, Pressure, winddirection, windspeed, rainfall } from "./right/svg/factor";
import { DeviceAttr } from "./types";
import Styles from "./style.module.scss"

const icons = [
  Temperature,
  Humidity,
  Pressure,
  winddirection,
  windspeed,
  rainfall,
];

export default function UI() {
  const [closingRecords, setClosingRecords] = useState(false);

  // 使用高层抽象管理所有 IoT 数据和 WebSocket 连接
  const {
    deviceData,
    keyPoint,
    loading: deviceLoading,
    error: deviceError,
    isConnected,
    realtimeMap,
  } = useIotDeviceManager({
    autoConnect: true,
    onStatusChange: (status) => {
      // 设备状态变化处理
    },
    onError: (error) => {
      // 设备错误处理
    }
  });

  // 使用 useMemo 缓存图表配置，避免重复创建
  const chartConfigs = useMemo(() => [
    {
      field: 'ys1',
      title: '温度 24 小时趋势',
      unit: '°C',
      chartType: 'line' as const,
      displayOptions: {
        title: '温度 24 小时趋势'
      }
    },
    {
      field: 'ys2', 
      title: '湿度 24 小时趋势',
      unit: '%',
      chartType: 'line' as const,
      displayOptions: {
        title: '湿度 24 小时趋势'
      }
    }
  ], []);

  // 统一获取所有图表数据
  const { chartsData, loading: chartsLoading, error: chartsError } = useIotChartsData({
    deviceData,
    fields: chartConfigs, 
    autoFetch: true,
    onError: (error) => {
      console.error('Charts data error:', error)
    }
  });

  // 使用可复用的注入器，得到各图表的最终数据（包含实时数据注入）
  const { effectiveDataMap } = useRealtimeCompareDataInjector({
    chartConfigs: { left: [], right: chartConfigs }, // 适配配置结构
    chartsData,
    deviceData,
    realtimeMap,
  });

  // 历史数据：使用统一的 headless 控制器
  const historyRecordsController = useHistoryRecordsController({
    uid: deviceData?.uid,
    keyPoint,
    defaultRangeHours: 24,
    onError: (e) => console.error('Records error:', e)
  });

  const WeatherDisplay = () => {
    const { weatherData, loading, error } = useWeatherData({ city: '大连' })

    if (loading) {
      return (
        <div style={{ textAlign: 'center', color: '#00aaff', padding: '20px' }}>
          加载天气数据中...
        </div>
      )
    }

    if (error) {
      return (
        <div style={{ textAlign: 'center', color: '#ff6666', padding: '20px' }}>
          天气数据加载失败
        </div>
      )
    }

    const getWeatherIcon = (wea: string) => {
      if (wea === '晴') return '☀️'
      if (wea === '多云') return '☁️'
      if (wea === '阴') return '☁️'
      if (wea.includes('雨')) return '🌧️'
      if (wea.includes('雪')) return '❄️'
      return '🌤️'
    }

    const formatDate = (dateStr: string) => {
      const date = new Date(dateStr)
      const today = new Date()
      const tomorrow = new Date(today)
      tomorrow.setDate(today.getDate() + 1)
      
      if (date.toDateString() === today.toDateString()) return '今天'
      if (date.toDateString() === tomorrow.toDateString()) return '明天'
      
      return `${date.getMonth() + 1}/${date.getDate()}`
    }
    
    return (
      <div>
        <h4 style={{ color: '#ffcc23', marginBottom: '16px', fontSize: '16px', fontWeight: 'bold' }}>
          7日天气 - {weatherData?.city}
        </h4>
        <div style={{ 
          maxHeight: '200px', 
          overflowY: 'auto',
          paddingRight: '4px'
        }}>
          {weatherData?.data?.map((dayWeather, index) => (
            <div key={index} style={{ 
              display: 'grid',
              gridTemplateColumns: '50px 30px 60px 50px 150px',
              alignItems: 'center',
              gap: '8px',
              padding: '5px 12px',
              marginBottom: '6px',
              background: 'rgba(9, 72, 140, 0.3)',
              borderRadius: '8px',
              border: '1px solid rgba(68, 213, 255, 0.3)',
              backdropFilter: 'blur(2px)',
              transition: 'all 0.2s ease'
            }}>
              <span style={{ 
                color: '#e6f7ff', 
                fontSize: '13px', 
                fontWeight: '500',
                textAlign: 'center'
              }}>
                {formatDate(dayWeather.date)}
              </span>
              
              <span style={{ 
                fontSize: '18px',
                textAlign: 'center'
              }}>
                {getWeatherIcon(dayWeather.wea)}
              </span>
              
              <span style={{ 
                color: '#00ff88', 
                fontSize: '12px',
                textAlign: 'center',
                fontWeight: '500'
              }}>
                {dayWeather.wea}
              </span>
              
              <div style={{ 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center',
                gap: '2px'
              }}>
                <span style={{ 
                  color: '#ff8a65', 
                  fontSize: '12px',
                  fontWeight: 'bold'
                }}>
                  {dayWeather.tem_day}°
                </span>
                <span style={{ 
                  color: '#64b5f6', 
                  fontSize: '11px'
                }}>
                  {dayWeather.tem_night}°
                </span>
              </div>
              
              <div style={{ 
                display: 'flex', 
                flexDirection: 'column',
                gap: '3px',
                alignItems: 'center'
              }}>
                <span style={{ 
                  color: '#ffffff', 
                  fontSize: '10px', 
                  background: 'rgba(0,0,0,0.5)', 
                  padding: '2px 6px', 
                  borderRadius: '10px',
                  minWidth: '40px',
                  textAlign: 'center'
                }}>
                  {dayWeather.win}
                </span>
                <span style={{ 
                  color: '#81c784', 
                  fontSize: '10px', 
                  background: 'rgba(0,0,0,0.3)', 
                  padding: '2px 6px', 
                  borderRadius: '10px',
                  minWidth: '40px',
                  textAlign: 'center'
                }}>
                  {dayWeather.win_speed}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  const isOnline = isConnected && deviceData?.status === 'online'

  // 调试信息
  console.log('Status debug:', {
    isConnected,
    deviceStatus: deviceData?.status,
    isOnline,
    deviceData
  })

  const showRecords = () => {
    if (historyRecordsController.state.visible || closingRecords) return;
    historyRecordsController.actions.open();
  };

  const closeRecords = () => {
    if (closingRecords || !historyRecordsController.state.visible) return;
    setClosingRecords(true);
    requestAnimationFrame(() => {
      historyRecordsController.actions.close();
      setTimeout(() => setClosingRecords(false), 200);
    });
  };

  const loading = deviceLoading || chartsLoading
  const error = deviceError || chartsError

  // useEffect(() => {
  //   // 仅在此页面隐藏 body 滚动条
  //   const originalOverflow = document.body.style.overflow;
  //   document.body.style.overflow = 'hidden';
    
  //   return () => {
  //     // 组件卸载时恢复原始滚动条状态
  //     document.body.style.overflow = originalOverflow;
  //   };
  // }, []);

  if (loading) {
    return (
      <div className="screen_w_ui" style={{ pointerEvents: 'none', position: 'relative', zIndex: 10 }}>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '100vh',
          color: 'white'
        }}>
          加载设备数据中...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="screen_w_ui" style={{ pointerEvents: 'none', position: 'relative', zIndex: 10 }}>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '100vh',
          color: 'red'
        }}>
          加载失败: {error.message}
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="screen_w_ui" style={{ pointerEvents: 'none', position: 'relative', zIndex: 10 }}>
        <Header />
        <div className={ Styles.container}>
          <div className={ Styles.left }>
            <div className={ Styles.leftTop }>
              { deviceData && (
                <div className={ Styles.deviceInfoContent }>
                  <div className={ Styles.deviceName }>{ deviceData.name }</div>
                  <div className={ Styles.productName }>{ deviceData.productName }</div>
                </div>
              )}
              <div className={ Styles.deviceInfoContainer }>
                <SVGDeviceStatus />
                <div className={Styles.statusIndicator}>
                <div className={`${Styles.statusDot} ${isOnline ? Styles.online : Styles.offline}`}></div>
                <span style={{ color: isOnline ? '#00ff88' : '#ff6666' }}>
                  {isOnline ? '设备在线' : '设备离线'}
                </span>
              </div>
              </div>
            </div>
            <div className={ Styles.leftBottom }>
              {Object.values(realtimeMap).map(
                (item: DeviceAttr, index: number) => {
                  const Icon = icons[index];
                  return (
                    <Fragment key={item.field}>
                      <SVGTemperature
                        name={item.name || ""}
                        unit={item.unit || ""}
                        value={Number(item.value).toFixed(1)}
                        Icon={Icon}
                      />
                    </Fragment>
                  );
                }
              )}
              <button className={ Styles.historyButton } onClick={showRecords}>历史数据</button>
            </div>
          </div>
          <div className={ Styles.center }>
            {/* <CenterOutline /> */}
          </div>
          <div className={ Styles.right }>
            <div className={Styles.rightTop}>
              {chartConfigs.map((config) => {
                const effectiveData = effectiveDataMap[config.field]
                if (!effectiveData) return null
                
                return (
                  <div key={config.field} className={Styles.chartContainer}>
                    <IotChart
                      config={config}
                      data={effectiveData}
                    />
                  </div>
                )
              })}
            </div>
            <div className={Styles.rightBottom}>
              <WeatherDisplay />
            </div>
          </div>
        </div>
        <HistoryRecordsModal controller={historyRecordsController} />
      </div>
    </>
  );
}
