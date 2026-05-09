import { useState } from 'react'
import api from '../api'
import Navbar from '../components/Navbar'

export default function Predict() {
  const [form, setForm] = useState({ rainfall: '', temperature: '', fertilizer: '' })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const predict = async (e) => {
    e.preventDefault()
    setLoading(true); setError(''); setResult(null)
    try {
      const { data } = await api.post('/api/ai/predict', {
        rainfall: parseFloat(form.rainfall),
        temperature: parseFloat(form.temperature),
        fertilizer: parseFloat(form.fertilizer),
      })
      setResult(data.predicted_yield_kg)
    } catch (err) {
      setError(err.response?.data?.error || 'Prediction failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <div className="p-6 max-w-lg mx-auto space-y-6">
        <h1 className="text-2xl font-bold">🤖 AI Yield Predictor</h1>
        <p className="text-gray-500 text-sm">Enter farm conditions to predict expected crop yield.</p>

        <form onSubmit={predict} className="bg-white p-6 rounded-2xl shadow space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-600">Rainfall (mm)</label>
            <input className="w-full border rounded-lg p-2 mt-1" type="number" placeholder="e.g. 110"
              value={form.rainfall} onChange={e => setForm({ ...form, rainfall: e.target.value })} required />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-600">Temperature (°C)</label>
            <input className="w-full border rounded-lg p-2 mt-1" type="number" placeholder="e.g. 26"
              value={form.temperature} onChange={e => setForm({ ...form, temperature: e.target.value })} required />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-600">Fertilizer (kg/ha)</label>
            <input className="w-full border rounded-lg p-2 mt-1" type="number" placeholder="e.g. 45"
              value={form.fertilizer} onChange={e => setForm({ ...form, fertilizer: e.target.value })} required />
          </div>
          <button className="w-full bg-green-700 text-white py-2 rounded-lg font-semibold" disabled={loading}>
            {loading ? 'Predicting...' : 'Predict Yield'}
          </button>
        </form>

        {result !== null && (
          <div className="bg-green-50 border border-green-300 p-6 rounded-2xl text-center">
            <p className="text-sm text-gray-500">Predicted Yield</p>
            <p className="text-4xl font-bold text-green-700 mt-1">{result} kg</p>
          </div>
        )}
        {error && <p className="text-red-500 text-sm text-center">{error}</p>}
      </div>
    </div>
  )
}
