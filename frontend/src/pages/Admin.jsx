import { useEffect, useState } from 'react'
import api from '../api'
import Navbar from '../components/Navbar'

export default function Admin() {
  const [users, setUsers] = useState([])
  const [error, setError] = useState('')

  const load = () => api.get('/api/admin/users').then(({ data }) => setUsers(data)).catch(() => setError('Admin access required'))

  useEffect(() => { load() }, [])

  const updateRole = async (id, role) => {
    await api.patch(`/api/admin/users/${id}/role`, { role })
    load()
  }

  const deleteUser = async (id) => {
    if (!confirm('Delete this user?')) return
    await api.delete(`/api/admin/users/${id}`)
    load()
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <div className="p-6 max-w-3xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold">👤 User Management</h1>
        {error && <p className="text-red-500 text-sm">{error}</p>}
        <div className="bg-white rounded-2xl shadow overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-left">
              <tr>
                <th className="p-3">ID</th>
                <th className="p-3">Email</th>
                <th className="p-3">Role</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id} className="border-t">
                  <td className="p-3 text-gray-400">{u.id}</td>
                  <td className="p-3">{u.email}</td>
                  <td className="p-3">
                    <select className="border rounded p-1 text-xs" value={u.role}
                      onChange={e => updateRole(u.id, e.target.value)}>
                      <option value="farmer">farmer</option>
                      <option value="agronomist">agronomist</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td className="p-3">
                    <button onClick={() => deleteUser(u.id)} className="text-red-500 hover:text-red-700 text-xs">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
