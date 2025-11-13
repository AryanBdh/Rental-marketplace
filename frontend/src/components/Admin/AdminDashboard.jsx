import React from 'react'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import StatsCard from './StatsCard'
import UsersTable from './UsersTable'
import RecentOrders from './RecentOrders'



export default function AdminDashboard() {


  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <Sidebar />

      <main className="ml-64 p-6">
        <Topbar />

        <section className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatsCard title="Total Users" value="1,234" delta="+4%" />
          <StatsCard title="Active Rentals" value="321" delta="+1.2%" />
          <StatsCard title="Revenue (Mo)" value="$12.4k" delta="+8%" />
        </section>

        <section className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-4">
          <UsersTable />
          <RecentOrders />
        </section>
      </main>
    </div>
  )
}
