import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api'
import Navbar from '../components/Navbar'
import WeatherWidget from '../components/WeatherWidget'

export default function Dashboard() {
  const [farms, setFarms] = useState([])
  const [stats, setStats] = useState({ active_crops: 0, total_revenue: 0 })
  const [notifications, setNotifications] = useState([])
  const [form, setForm] = useState({ name: '', location: '' })
  const [showForm, setShowForm] = useState(false)

  const load = () => {
    api.get('/api/farms/').then(({ data }) => setFarms(data)).catch(() => {})
    api.get('/api/crops/analytics').then(({ data }) => setStats(data)).catch(() => {})
    api.get('/api/crops/notifications').then(({ data }) => setNotifications(data)).catch(() => {})
  }

  useEffect(() => { load() }, [])

  const createFarm = async (e) => {
    e.preventDefault()
    await api.post('/api/farms/', form)
    setForm({ name: '', location: '' })
    setShowForm(false)
    load()
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <div className="p-4 max-w-5xl mx-auto space-y-6">

        <div className="bg-green-700 text-white rounded-2xl p-6 shadow-lg">
          <h1 className="text-3xl font-bold">AgriTech Dashboard</h1>
          <p className="mt-1 text-green-100">Monitor farms, crops, weather, and profitability.</p>
        </div>

        {notifications.length > 0 && (
          <div className="space-y-2">
            {notifications.map((n, i) => (
              <div key={i} className={`p-3 rounded-xl text-sm font-medium ${n.type === 'warning' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                ⚠ {n.crop}: {n.message}
              </div>
            ))}
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-2xl shadow">
            <h2 className="text-sm text-gray-500">Farms</h2>
            <p className="text-3xl font-bold mt-1">{farms.length}</p>
          </div>
          <div className="bg-white p-5 rounded-2xl shadow">
            <h2 className="text-sm text-gray-500">Active Crops</h2>
            <p className="text-3xl font-bold mt-1">{stats.active_crops ?? '—'}</p>
          </div>
          <div className="bg-white p-5 rounded-2xl shadow">
            <h2 className="text-sm text-gray-500">Total Revenue</h2>
            <p className="text-3xl font-bold mt-1">${stats.total_revenue ?? '—'}</p>
          </div>
        </div>

        <WeatherWidget city="Nairobi" />

        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold">Your Farms</h2>
          <button onClick={() => setShowForm(!showForm)} className="bg-green-700 text-white px-4 py-2 rounded-xl text-sm">
            + Add Farm
          </button>
        </div>

        {showForm && (
          <form onSubmit={createFarm} className="bg-white p-4 rounded-2xl shadow space-y-3">
            <input className="w-full border rounded-lg p-2" placeholder="Farm name" value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })} required />
            <input className="w-full border rounded-lg p-2" placeholder="Location" value={form.location}
              onChange={e => setForm({ ...form, location: e.target.value })} />
            <button className="bg-green-700 text-white px-4 py-2 rounded-lg text-sm">Save Farm</button>
          </form>
        )}

        <div className="space-y-3">
          {farms.map(f => (
            <Link key={f.id} to={`/farms/${f.id}`}
              className="block bg-white p-4 rounded-xl shadow hover:shadow-md transition flex justify-between items-center">
              <div>
                <span className="font-semibold">{f.name}</span>
                {f.location && <span className="text-gray-500 ml-2 text-sm">— {f.location}</span>}
              </div>
              <span className="text-green-700 text-sm">View →</span>
            </Link>
          ))}
          {farms.length === 0 && <p className="text-gray-400 text-sm">No farms yet. Add one above.</p>}
        </div>
      </div>
    </div>
  )
}
