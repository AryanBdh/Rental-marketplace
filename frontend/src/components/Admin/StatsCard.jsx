import React from 'react'

export default function StatsCard({ title, value, delta }) {
  return (
    <div className="bg-white/5 p-4 rounded-lg flex-1 min-w-[12rem]">
      <div className="text-sm text-blue-100">{title}</div>
      <div className="mt-2 text-2xl font-bold text-white">{value}</div>
      {delta && <div className="text-sm text-green-400 mt-1">{delta}</div>}
    </div>
  )
}
