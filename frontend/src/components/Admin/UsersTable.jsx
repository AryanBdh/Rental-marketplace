import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

export default function UsersTable() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(false)

  const getToken = () => {
    try {
      return localStorage.getItem('token')
    } catch (err) {
      return null
    }
  }

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const token = getToken()
      const res = await fetch(`/api/user`, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      })
      const text = await res.text()
      let data
      try {
        data = JSON.parse(text)
      } catch (_) {
        toast.error('Unexpected response when loading users')
        setUsers([])
        return
      }

      // allow either array or { users: [] }
      const list = Array.isArray(data) ? data : data.users || []
      setUsers(list)
    } catch (err) {
      console.error('Failed to fetch users', err)
      toast.error('Network error while loading users')
      setUsers([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  const formatRoles = (role, user) => {
    if (Array.isArray(role)) {
      return role.join(', ')
    }
    if (typeof role === 'string' && role.trim()) {
      return role
    }
    // legacy flag fallback
    if (user && (user.isAdmin || user.role === 'admin')) return 'Admin'
    return 'User'
  }

  return (
    <div className="bg-transparent rounded-lg p-0">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-medium text-slate-900">Recent Users</h3>
        <div className="text-sm text-slate-700">Total: <span className="font-semibold text-slate-900">{users.length}</span></div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-slate-700">
            <tr>
              <th className="py-2">Name</th>
              <th className="py-2">Email</th>
              <th className="py-2">Role</th>
              <th className="py-2">Actions</th>
            </tr>
          </thead>
          <tbody className="text-slate-800">
            {loading && (
              <tr>
                <td colSpan={4} className="py-4 text-sm text-slate-700">Loading users...</td>
              </tr>
            )}
            {!loading && users.length === 0 && (
              <tr>
                <td colSpan={4} className="py-4 text-sm text-slate-700">No users found.</td>
              </tr>
            )}
            {!loading && users.map((u) => (
              <tr key={u._id || u.id} className="border-t border-white/5">
                <td className="py-3">{u.name || u.fullName || '—'}</td>
                <td className="py-3 text-sm text-slate-700">{u.email || '—'}</td>
                <td className="py-3">{formatRoles(u.role, u)}</td>
                <td className="py-3">
                  <button className="text-sm px-2 py-1 bg-slate-100 text-slate-900 rounded">View</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
