import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import api from '../api'
import Navbar from '../components/Navbar'
import YieldChart from '../components/YieldChart'

const STATUS_COLORS = { planted: 'bg-yellow-100 text-yellow-700', growing: 'bg-blue-100 text-blue-700', harvested: 'bg-green-100 text-green-700' }

export default function FarmDetail() {
  const { id } = useParams()
  const [crops, setCrops] = useState([])
  const [selected, setSelected] = useState(null)
  const [yields, setYields] = useState([])
  const [profit, setProfit] = useState(null)
  const [cropForm, setCropForm] = useState({ name: '', planted_on: '', status: 'planted' })
  const [yieldForm, setYieldForm] = useState({ quantity_kg: '' })
  const [expenseForm, setExpenseForm] = useState({ amount: '', category: '' })
  const [saleForm, setSaleForm] = useState({ revenue: '' })
  const [tab, setTab] = useState('yields')

  const loadCrops = () => api.get(`/api/crops/?farm_id=${id}`).then(({ data }) => setCrops(data)).catch(() => {})

  const loadCropDetail = (crop) => {
    setSelected(crop)
    api.get(`/api/crops/yields/${crop.id}`).then(({ data }) => setYields(data)).catch(() => {})
    api.get(`/api/crops/profit/${crop.id}`).then(({ data }) => setProfit(data)).catch(() => {})
  }

  useEffect(() => { loadCrops() }, [id])

  const addCrop = async (e) => {
    e.preventDefault()
    await api.post('/api/crops/', { ...cropForm, farm_id: parseInt(id) })
    setCropForm({ name: '', planted_on: '', status: 'planted' })
    loadCrops()
  }

  const updateStatus = async (cropId, status) => {
    await api.patch(`/api/crops/${cropId}`, { status })
    loadCrops()
    if (selected?.id === cropId) setSelected({ ...selected, status })
  }

  const recordYield = async (e) => {
    e.preventDefault()
    await api.post('/api/crops/yields', { crop_id: selected.id, quantity_kg: parseFloat(yieldForm.quantity_kg) })
    setYieldForm({ quantity_kg: '' })
    loadCropDetail(selected)
  }

  const addExpense = async (e) => {
    e.preventDefault()
    await api.post('/api/crops/expenses', { crop_id: selected.id, amount: parseFloat(expenseForm.amount), category: expenseForm.category })
    setExpenseForm({ amount: '', category: '' })
    loadCropDetail(selected)
  }

  const addSale = async (e) => {
    e.preventDefault()
    await api.post('/api/crops/sales', { crop_id: selected.id, revenue: parseFloat(saleForm.revenue) })
    setSaleForm({ revenue: '' })
    loadCropDetail(selected)
  }

  const exportCSV = () => {
    const rows = [['Crop', 'Status', 'Planted', 'Harvested', 'Days Growing']]
    crops.forEach(c => rows.push([c.name, c.status, c.planted_on, c.harvested_on || '', c.days_growing || '']))
    const csv = rows.map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `farm-${id}-crops.csv`; a.click()
  }

  const chartData = yields.map(y => ({ date: y.recorded_at?.slice(0, 10), quantity: y.quantity_kg }))

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <div className="p-4 max-w-5xl mx-auto space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Farm #{id} — Crops</h1>
          <button onClick={exportCSV} className="bg-gray-700 text-white px-4 py-2 rounded-xl text-sm">⬇ Export CSV</button>
        </div>

        <form onSubmit={addCrop} className="bg-white p-4 rounded-2xl shadow grid md:grid-cols-4 gap-3">
          <input className="border rounded-lg p-2" placeholder="Crop name" value={cropForm.name}
            onChange={e => setCropForm({ ...cropForm, name: e.target.value })} required />
          <input className="border rounded-lg p-2" type="date" value={cropForm.planted_on}
            onChange={e => setCropForm({ ...cropForm, planted_on: e.target.value })} />
          <select className="border rounded-lg p-2" value={cropForm.status}
            onChange={e => setCropForm({ ...cropForm, status: e.target.value })}>
            <option value="planted">Planted</option>
            <option value="growing">Growing</option>
            <option value="harvested">Harvested</option>
          </select>
          <button className="bg-green-700 text-white rounded-lg py-2 text-sm">+ Add Crop</button>
        </form>

        <div className="space-y-3">
          {crops.map(c => (
            <div key={c.id} className={`bg-white p-4 rounded-xl shadow cursor-pointer border-2 ${selected?.id === c.id ? 'border-green-500' : 'border-transparent'}`}
              onClick={() => loadCropDetail(c)}>
              <div className="flex justify-between items-center">
                <div>
                  <span className="font-semibold">{c.name}</span>
                  {c.overdue && <span className="ml-2 text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">⚠ Overdue</span>}
                  <p className="text-xs text-gray-400 mt-0.5">Planted: {c.planted_on} {c.days_growing ? `· ${c.days_growing} days` : ''}</p>
                </div>
                <div className="flex gap-2 items-center">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_COLORS[c.status]}`}>{c.status}</span>
                  <select className="text-xs border rounded p-1" value={c.status}
                    onClick={e => e.stopPropagation()}
                    onChange={e => updateStatus(c.id, e.target.value)}>
                    <option value="planted">Planted</option>
                    <option value="growing">Growing</option>
                    <option value="harvested">Harvested</option>
                  </select>
                </div>
              </div>
            </div>
          ))}
          {crops.length === 0 && <p className="text-gray-400 text-sm">No crops yet.</p>}
        </div>

        {selected && (
          <div className="bg-white rounded-2xl shadow p-5 space-y-4">
            <h2 className="text-xl font-bold">{selected.name} — Details</h2>

            <div className="flex gap-3 border-b pb-2">
              {['yields', 'expenses', 'profit'].map(t => (
                <button key={t} onClick={() => setTab(t)}
                  className={`text-sm px-3 py-1 rounded-lg capitalize ${tab === t ? 'bg-green-700 text-white' : 'text-gray-500 hover:bg-gray-100'}`}>
                  {t}
                </button>
              ))}
            </div>

            {tab === 'yields' && (
              <div className="space-y-4">
                <YieldChart data={chartData} />
                <form onSubmit={recordYield} className="flex gap-3">
                  <input className="border rounded-lg p-2 flex-1" type="number" placeholder="Yield (kg)" value={yieldForm.quantity_kg}
                    onChange={e => setYieldForm({ quantity_kg: e.target.value })} required />
                  <button className="bg-green-700 text-white px-4 rounded-lg text-sm">Record</button>
                </form>
                <div className="space-y-1">
                  {yields.map(y => (
                    <div key={y.id} className="flex justify-between text-sm text-gray-600 border-b py-1">
                      <span>{y.recorded_at?.slice(0, 10)}</span>
                      <span className="font-medium">{y.quantity_kg} kg</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'expenses' && (
              <div className="space-y-4">
                <form onSubmit={addExpense} className="grid grid-cols-3 gap-3">
                  <input className="border rounded-lg p-2" placeholder="Category (e.g. seeds)" value={expenseForm.category}
                    onChange={e => setExpenseForm({ ...expenseForm, category: e.target.value })} required />
                  <input className="border rounded-lg p-2" type="number" placeholder="Amount ($)" value={expenseForm.amount}
                    onChange={e => setExpenseForm({ ...expenseForm, amount: e.target.value })} required />
                  <button className="bg-red-600 text-white rounded-lg text-sm">Add Expense</button>
                </form>
                <form onSubmit={addSale} className="grid grid-cols-3 gap-3">
                  <input className="border rounded-lg p-2 col-span-2" type="number" placeholder="Sale revenue ($)" value={saleForm.revenue}
                    onChange={e => setSaleForm({ revenue: e.target.value })} required />
                  <button className="bg-blue-600 text-white rounded-lg text-sm">Record Sale</button>
                </form>
              </div>
            )}

            {tab === 'profit' && profit && (
              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="bg-green-50 p-4 rounded-xl">
                  <p className="text-2xl font-bold text-green-700">${profit.sales}</p>
                  <p className="text-xs text-gray-500 mt-1">Total Sales</p>
                </div>
                <div className="bg-red-50 p-4 rounded-xl">
                  <p className="text-2xl font-bold text-red-600">${profit.expenses}</p>
                  <p className="text-xs text-gray-500 mt-1">Total Expenses</p>
                </div>
                <div className={`p-4 rounded-xl ${profit.profit >= 0 ? 'bg-blue-50' : 'bg-orange-50'}`}>
                  <p className={`text-2xl font-bold ${profit.profit >= 0 ? 'text-blue-700' : 'text-orange-600'}`}>${profit.profit}</p>
                  <p className="text-xs text-gray-500 mt-1">Net Profit</p>
                </div>
                {profit.expense_breakdown?.length > 0 && (
                  <div className="col-span-3 text-left">
                    <p className="text-sm font-semibold mb-2">Expense Breakdown</p>
                    {profit.expense_breakdown.map((e, i) => (
                      <div key={i} className="flex justify-between text-sm border-b py-1">
                        <span className="capitalize">{e.category}</span>
                        <span>${e.amount}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
