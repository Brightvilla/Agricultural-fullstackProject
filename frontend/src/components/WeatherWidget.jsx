import { useEffect, useState } from 'react'
import api from '../api'

export default function WeatherWidget({ city = 'Nairobi' }) {
  const [weather, setWeather] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get(`/api/weather/${city}`)
      .then(({ data }) => setWeather(data))
      .catch(() => setError('Weather unavailable'))
  }, [city])

  if (error) return <div className="bg-white p-4 rounded-2xl shadow text-gray-400 text-sm">{error}</div>
  if (!weather) return <div className="bg-white p-4 rounded-2xl shadow text-gray-400 text-sm">Loading weather...</div>

  return (
    <div className="bg-blue-50 border border-blue-200 p-5 rounded-2xl shadow">
      <h2 className="text-lg font-semibold text-blue-700">🌤 Weather — {city}</h2>
      <div className="mt-3 grid grid-cols-3 gap-3 text-center">
        <div><p className="text-2xl font-bold">{weather.temperature}°C</p><p className="text-xs text-gray-500">Temp</p></div>
        <div><p className="text-2xl font-bold">{weather.humidity}%</p><p className="text-xs text-gray-500">Humidity</p></div>
        <div><p className="text-sm font-medium capitalize mt-2">{weather.weather}</p><p className="text-xs text-gray-500">Condition</p></div>
      </div>
    </div>
  )
}
