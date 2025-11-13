import React from 'react'
import { Link } from 'react-router-dom'

export default function ItemCard({ item }) {
  const id = item._id || item.id
  return (
    <Link to={id ? `/item/${id}` : '#'} className="block hover:scale-[1.01] transition-transform">
      <article className="bg-white/5 rounded-lg overflow-hidden shadow-sm cursor-pointer">
        <div className="h-65 bg-gray-800 flex items-center justify-center">
          {item.images && item.images.length > 0 ? (
            <img src={item.images[0]} alt={item.name} className="object-cover h-40 w-full" />
          ) : (
            <div className="text-gray-400">No image</div>
          )}
        </div>
        <div className="p-4">
          <h3 className="font-semibold text-white text-lg">{item.name}</h3>
          <p className="text-sm text-blue-100 mt-1">{item.description || '—'}</p>
          <div className="mt-3 flex items-center justify-between">
            <div>
              <div className="text-sm text-blue-100">Price</div>
              <div className="font-bold text-white">${item.price}</div>
            </div>
            <div className={`px-2 py-1 rounded text-sm ${item.availability ? 'bg-green-600' : 'bg-slate-600'}`}>
              {item.availability ? 'Available' : 'Unavailable'}
            </div>
          </div>
        </div>
      </article>
    </Link>
  )
}
