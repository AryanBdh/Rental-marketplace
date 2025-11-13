import React from 'react'

export default function Topbar({ title = 'Dashboard' }) {
  return (
    <header className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
      <h2 className="text-xl font-semibold text-white">{title}</h2>
      <div className="flex items-center gap-3">
        <input
          type="search"
          placeholder="Search users, orders..."
          className="hidden sm:inline-block px-3 py-1 rounded bg-white/10 placeholder-white/70 text-white focus:outline-none"
        />
        <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-white">
          A
        </div>
      </div>
    </header>
  )
}
