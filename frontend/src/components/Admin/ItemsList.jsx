import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

export default function ItemsList() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)

  const fetchItems = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/items')
      const text = await res.text()
      let data
      try { data = JSON.parse(text) } catch (_) { toast.error('Unexpected response when loading items'); setItems([]); return }
      const list = Array.isArray(data) ? data : data.items || []
      setItems(list)
    } catch (err) {
      console.error('Failed to load items', err)
      toast.error('Network error while loading items')
      setItems([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchItems() }, [])

  return (
    <div>
      <h3 className="text-lg font-medium text-slate-900 mb-3">Recent Items</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-slate-700">
            <tr>
              <th className="py-2">Name</th>
              <th className="py-2">Owner</th>
              <th className="py-2">Price</th>
              <th className="py-2">Category</th>
            </tr>
          </thead>
          <tbody className="text-slate-800">
            {loading && (
              <tr><td colSpan={4} className="py-4 text-sm text-slate-700">Loading items...</td></tr>
            )}
            {!loading && items.length === 0 && (
              <tr><td colSpan={4} className="py-4 text-sm text-slate-700">No items found.</td></tr>
            )}
            {!loading && items.map((it) => (
              <tr key={it._id || it.id} className="border-t border-white/5">
                <td className="py-3">{it.name}</td>
                <td className="py-3">{it.owner?.name || it.owner?.email || '—'}</td>
                <td className="py-3">{it.price}{it.priceUnit ? ` /${it.priceUnit}` : '/day'}</td>
                <td className="py-3">{it.category?.name || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
