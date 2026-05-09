import { Link, useNavigate } from 'react-router-dom'

export default function Navbar() {
  const navigate = useNavigate()
  const logout = () => { localStorage.removeItem('token'); navigate('/login') }

  return (
    <nav className="bg-green-700 text-white px-6 py-3 flex justify-between items-center shadow">
      <Link to="/" className="text-xl font-bold">🌱 AgriTech</Link>
      <div className="flex gap-4 text-sm">
        <Link to="/" className="hover:text-green-200">Dashboard</Link>
        <Link to="/analytics" className="hover:text-green-200">Analytics</Link>
        <Link to="/predict" className="hover:text-green-200">AI Predict</Link>
        <Link to="/admin" className="hover:text-green-200">Admin</Link>
        <button onClick={logout} className="hover:text-green-200">Logout</button>
      </div>
    </nav>
  )
}
