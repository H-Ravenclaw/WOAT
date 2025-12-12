import { useWeatherData } from '@shared'
import styles from './styles.module.scss'

/**
 * 天气信息组件
 */
export function WeatherDisplay({ city = "北京" }: { city: string }) {
  const { weatherData, loading, error } = useWeatherData({ city })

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

  if (loading) {
    return (
      <div>
        <div className={styles.extraHead}>
          <svg viewBox="0 0 1024 1024" version="1.1">
            <path d="M512 85.333333c235.648 0 426.666667 191.018667 426.666667 426.666667s-191.018667 426.666667-426.666667 426.666667S85.333333 747.648 85.333333 512 276.352 85.333333 512 85.333333z" fill="#FF6955"/>
          </svg>
          <span className={styles.extraHeadTitle}>天气信息</span>
        </div>
        <div style={{ textAlign: 'center', color: '#00aaff', padding: '20px' }}>
          加载天气数据中...
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div>
        <div className={styles.extraHead}>
          <svg viewBox="0 0 1024 1024" version="1.1">
            <path d="M512 85.333333c235.648 0 426.666667 191.018667 426.666667 426.666667s-191.018667 426.666667-426.666667 426.666667S85.333333 747.648 85.333333 512 276.352 85.333333 512 85.333333z" fill="#ff6666"/>
          </svg>
          <span className={styles.extraHeadTitle}>天气信息</span>
        </div>
        <div style={{ textAlign: 'center', color: '#ff6666', padding: '20px' }}>
          天气数据加载失败
        </div>
      </div>
    )
  }
  
  return (
    <div>
      <div className={styles.extraHead}>
        <svg viewBox="0 0 1024 1024">
          <path d="M406.068966 17.655172c126.993655 0 236.57931 74.504828 287.479172 182.166069a397.982897 397.982897 0 0 0-84.356414-5.225931A246.872276 246.872276 0 0 0 406.068966 88.275862C269.559172 88.275862 158.896552 198.938483 158.896552 335.448276c0 43.202207 11.087448 83.809103 30.543448 119.137103a271.713103 271.713103 0 0 0-63.894069 30.296276A316.221793 316.221793 0 0 1 88.275862 335.448276C88.275862 159.938207 230.558897 17.655172 406.068966 17.655172z" fill="#FFCE00"></path>
          <path d="M626.758621 194.206897C846.141793 194.206897 1024 372.065103 1024 591.448276c0 210.484966-163.716414 382.746483-370.758621 396.358621V988.689655H247.172414v-1.271172C108.473379 974.106483 0 857.229241 0 715.034483c0-146.114207 114.511448-265.480828 258.683586-273.249104C317.775448 296.571586 460.305655 194.206897 626.758621 194.206897z m0 70.620689a326.708966 326.708966 0 0 0-302.662621 203.564138l-16.896 41.489655-44.720552 2.418759C155.188966 518.091034 70.62069 607.055448 70.62069 715.034483c0 104.801103 79.801379 192.158897 183.313655 202.098758l9.904552 0.935725h373.76l11.016827-0.706207c168.96-11.122759 301.673931-150.386759 304.710621-319.982345L953.37931 591.448276C953.37931 411.065379 807.141517 264.827586 626.758621 264.827586z" fill="#FF6955"></path>
        </svg>
        <span className={`${styles.extraHeadTitle} ${styles.weatherTitle}`}>7日天气 - {weatherData?.city}</span>
      </div>
      
      <div className={styles.weatherContent}>
        <div className={styles.weatherList}>
          <div className={styles.weatherScrollContainer}>
            {weatherData?.data?.map((dayWeather, index) => (
              <div key={index} className={`${styles.weatherDay} ${index === 0 ? styles.today : ''}`}>
                <div className={styles.weatherDate}>
                  {formatDate(dayWeather.date)}
                </div>
                <div className={styles.weatherIcon}>
                  {getWeatherIcon(dayWeather.wea)}
                </div>
                <div className={styles.weatherDesc}>
                  {dayWeather.wea}
                </div>
                <div className={styles.weatherTemp}>
                  <span className={styles.tempHigh}>{dayWeather.tem_day}°</span>
                  <span className={styles.tempLow}>{dayWeather.tem_night}°</span>
                </div>
                <div className={styles.weatherWind}>
                  <span>{dayWeather.win}</span>
                  <span>{dayWeather.win_speed}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default WeatherDisplay
