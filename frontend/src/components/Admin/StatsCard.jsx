import React from 'react'

export default function StatsCard({ title, value, delta }) {
  return (
    <div className="bg-transparent p-0 rounded-lg flex-1 min-w-48">
      <div className="text-sm text-slate-700">{title}</div>
      <div className="mt-2 text-2xl font-bold text-slate-900">{value}</div>
      {delta && <div className="text-sm text-green-600 mt-1">{delta}</div>}
    </div>
  )
}
