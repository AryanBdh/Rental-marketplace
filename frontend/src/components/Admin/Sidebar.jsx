import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

export default function Sidebar() {

  const navigate = useNavigate()
  const linkClass = ({ isActive }) =>
    `block px-4 py-2 text-slate-800 rounded-lg hover:bg-white/20 transition-colors ${
      isActive ? 'bg-white/30' : ''
    }`


    const handleLogout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    toast.success("Logged out successfully")
    navigate("/")
  }
  return (
    <aside className="w-64 bg-[#FFF8DE] shadow-sm text-slate-900 min-h-screen p-4 fixed border-r border-white/20">
      <div className="text-2xl font-bold mb-6 text-slate-900">Admin</div>
      <nav className="flex flex-col gap-2">
        <NavLink to="/admin" end className={linkClass}>
          Dashboard
        </NavLink>
        <NavLink to="/admin/users" className={linkClass}>
          Users
        </NavLink>
          <NavLink to="/admin/categories" className={linkClass}>
            Categories
          </NavLink>
        <NavLink to="/admin/items" className={linkClass}>
          Items
        </NavLink>
        <NavLink to="/admin/settings" className={linkClass}>
          Settings
        </NavLink>
        <button onClick={handleLogout} className="block w-full text-left px-4 py-2 rounded-lg hover:bg-white/20 transition-colors text-slate-800">
          Logout
        </button>
      </nav>
    </aside>
  )
}
