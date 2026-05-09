import { useEffect, useState } from 'react'
import {
  ResponsiveContainer, LineChart, Line,
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
} from 'recharts'
import api from '../api'
import Navbar from '../components/Navbar'

export default function Analytics() {
  const [data, setData] = useState({ yield_trend: [], revenue_by_crop: [], total_crops: 0, active_crops: 0, total_revenue: 0 })

  useEffect(() => {
    api.get('/api/crops/analytics').then(({ data }) => setData(data)).catch(() => {})
  }, [])

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <div className="p-6 max-w-5xl mx-auto space-y-8">
        <h1 className="text-2xl font-bold">Analytics</h1>

        <div className="grid md:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-2xl shadow text-center">
            <p className="text-3xl font-bold text-green-700">{data.total_crops}</p>
            <p className="text-sm text-gray-500 mt-1">Total Crops</p>
          </div>
          <div className="bg-white p-5 rounded-2xl shadow text-center">
            <p className="text-3xl font-bold text-blue-600">{data.active_crops}</p>
            <p className="text-sm text-gray-500 mt-1">Active Crops</p>
          </div>
          <div className="bg-white p-5 rounded-2xl shadow text-center">
            <p className="text-3xl font-bold text-purple-600">${data.total_revenue}</p>
            <p className="text-sm text-gray-500 mt-1">Total Revenue</p>
          </div>
        </div>

        <div>
          <h2 className="text-xl font-bold mb-3">Yield Trends</h2>
          <div className="bg-white p-4 rounded-2xl shadow h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.yield_trend.length ? data.yield_trend : [{ month: 'No data', yield: 0 }]}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="yield" stroke="#15803d" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div>
          <h2 className="text-xl font-bold mb-3">Revenue by Crop</h2>
          <div className="bg-white p-4 rounded-2xl shadow h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.revenue_by_crop.length ? data.revenue_by_crop : [{ crop: 'No data', revenue: 0 }]}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="crop" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="revenue" fill="#15803d" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}
