import { useState, useEffect, useCallback } from 'react'

export interface WeatherDay {
  date: string
  wea: string
  wea_img: string
  tem_day: string
  tem_night: string
  win: string
  win_speed: string
}

export interface WeatherData {
  cityid: string
  city: string
  update_time: string
  data: WeatherDay[]
}

export interface UseWeatherDataOptions {
  appid?: string
  appsecret?: string
  city?: string
  autoFetch?: boolean
}

export interface UseWeatherDataReturn {
  weatherData: WeatherData | null
  loading: boolean
  error: Error | null
  refetch: () => Promise<void>
}

export function useWeatherData(options: UseWeatherDataOptions = {}): UseWeatherDataReturn {
  const {
    appid = '89586892',
    appsecret = 'Z2Qo4mEU',
    city = '重庆',
    autoFetch = true
  } = options

  const [weatherData, setWeatherData] = useState<WeatherData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const fetchWeatherData = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const params = new URLSearchParams({
        appid,
        appsecret,
        city
      })

      const response = await fetch(`http://v1.yiketianqi.com/free/week?${params}`)
      
      if (!response.ok) {
        throw new Error(`Weather API request failed: ${response.status}`)
      }

      const data: WeatherData = await response.json()
      setWeatherData(data)
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to fetch weather data')
      setError(error)
      console.error('Weather data fetch error:', error)
    } finally {
      setLoading(false)
    }
  }, [appid, appsecret, city])

  useEffect(() => {
    if (autoFetch) {
      fetchWeatherData()
    }
  }, [autoFetch, fetchWeatherData])

  return {
    weatherData,
    loading,
    error,
    refetch: fetchWeatherData
  }
}
