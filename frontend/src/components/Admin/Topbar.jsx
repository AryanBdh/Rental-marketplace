import React from 'react'

export default function Topbar({ title = 'Dashboard' }) {
  return (
    <header className="flex items-center justify-between p-4 bg-white/70 rounded-lg">
      <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
      <div className="flex items-center gap-3">
        <input
          type="search"
          placeholder="Search users, orders..."
          className="hidden sm:inline-block px-3 py-1 rounded bg-gray-200 placeholder-slate-600 text-slate-800 focus:outline-none"
        />
        <div className="w-9 h-9 rounded-full bg-gray-400 flex items-center justify-center text-white">
          A
        </div>
      </div>
    </header>
  )
}
