import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

export default function YieldChart({ data }) {
  return (
    <div className="bg-white p-4 rounded-2xl shadow h-64">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Line type="monotone" dataKey="quantity" stroke="#15803d" strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
