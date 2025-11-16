import React from 'react'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import { Outlet } from 'react-router-dom'

export default function AdminDashboard() {
  return (
    <div className="min-h-screen bg-[#FFF8DE] text-slate-900">
      <Sidebar />

      <main className="ml-64 p-6 text-slate-900 min-h-screen">
        <Topbar />

        {/* Outlet will render the selected admin child route (overview, users, products, etc.) */}
        <div className="mt-6">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
