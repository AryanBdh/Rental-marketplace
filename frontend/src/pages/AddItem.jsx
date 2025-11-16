import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import toast from 'react-hot-toast'

export default function AddItem() {
  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    priceUnit: 'day',
    category: '',
    condition: 'good',
    images: [], // File objects
  })
  const [categories, setCategories] = useState([])
  const [previews, setPreviews] = useState([])

  // revoke object URLs on cleanup
  useEffect(() => {
    return () => {
      previews.forEach((p) => {
        try { URL.revokeObjectURL(p) } catch (e) {}
      })
    }
  }, [previews])
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }))

  const handleImageChange = (idx, value) => {
    // not used when uploading files
    const imgs = [...form.images]
    imgs[idx] = value
    setForm((p) => ({ ...p, images: imgs }))
  }

  const addImageField = () => setForm((p) => ({ ...p, images: [...p.images, ''] }))

  useEffect(() => {
    // load categories for dropdown
    let mounted = true
    async function loadCategories() {
      try {
        const res = await fetch('/api/categories')
        if (!res.ok) return
        const data = await res.json()
        if (mounted && Array.isArray(data)) setCategories(data)
      } catch (err) {
        console.warn('Failed to load categories', err)
      }
    }
    loadCategories()
    return () => { mounted = false }
  }, [])

  const handleFilesSelected = (files) => {
    const list = Array.from(files || [])
    setForm((p) => ({ ...p, images: list }))
    // generate previews
    const p = list.map((f) => URL.createObjectURL(f))
    setPreviews(p)
  }

  const removePreview = (index) => {
    const newFiles = [...form.images]
    newFiles.splice(index, 1)
    setForm((p) => ({ ...p, images: newFiles }))
    const newPreviews = [...previews]
    // revoke object URL
    URL.revokeObjectURL(newPreviews[index])
    newPreviews.splice(index, 1)
    setPreviews(newPreviews)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.price) return toast.error('Please provide at least name and price')
    try {
      setLoading(true)
      const token = localStorage.getItem('token')
  let res
      // If user selected files, use multipart/form-data
  if (form.images && form.images.length > 0 && form.images[0] instanceof File) {
        const fd = new FormData()
        fd.append('name', form.name)
        fd.append('description', form.description)
        fd.append('price', String(Number(form.price)))
        fd.append('priceUnit', form.priceUnit || 'day')
        if (form.category) fd.append('category', form.category)
        if (form.condition) fd.append('condition', form.condition)
        form.images.forEach((f) => fd.append('images', f))

        res = await fetch('/api/items', {
          method: 'POST',
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: fd,
        })
      } else {
        const body = {
          name: form.name,
          description: form.description,
          price: Number(form.price),
          priceUnit: form.priceUnit || 'day',
          category: form.category,
          condition: form.condition,
          images: form.images && form.images.length ? form.images : [],
        }

        res = await fetch('/api/items', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify(body),
        })
      }

      const respText = await res.text()
      let data
      try {
        data = respText ? JSON.parse(respText) : {}
      } catch (err) {
        data = { message: respText }
      }

      if (!res.ok) {
        const msg = data?.message || `Failed to add item (${res.status})`
        throw new Error(msg)
      }

      toast.success('Item added successfully')
      navigate('/profile')
    } catch (err) {
      console.error('Add item error', err)
      toast.error(err.message || 'Failed to add item')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0f1420] text-white">
      <div className="max-w-3xl mx-auto p-6">
        <h1 className="text-2xl font-semibold mb-4">Add New Item</h1>
        <form onSubmit={handleSubmit} className="space-y-4 bg-[#162337] p-6 rounded">
          <div>
            <label className="block text-sm font-medium mb-1">Name</label>
            <Input name="name" value={form.name} onChange={handleChange} required />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea name="description" value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} className="w-full p-2 bg-[#0f1420] rounded" rows={4} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Price</label>
            <div className="flex items-center gap-2">
              <Input name="price" type="number" value={form.price} onChange={handleChange} required />
              <select name="priceUnit" value={form.priceUnit} onChange={(e) => setForm((p) => ({ ...p, priceUnit: e.target.value }))} className="bg-[#0f1420] rounded px-3 py-2">
                <option value="day">/day</option>
                <option value="month">/month</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Category</label>
            <select name="category" value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))} className="w-full bg-[#0f1420] rounded px-3 py-2">
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c._id || c.id} value={c._id || c.id}>{c.name || c.title || c.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Condition</label>
            <select name="condition" value={form.condition} onChange={(e) => setForm((p) => ({ ...p, condition: e.target.value }))} className="w-full bg-[#0f1420] rounded px-3 py-2">
              <option value="new">New</option>
              <option value="like-new">Like New</option>
              <option value="good">Good</option>
              <option value="fair">Fair</option>
              <option value="poor">Poor</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Images (choose from device)</label>
            <input type="file" accept="image/*" multiple onChange={(e) => handleFilesSelected(e.target.files)} className="w-full text-sm text-gray-400" />
            <div className="mt-3 grid grid-cols-3 gap-2">
              {previews.map((src, idx) => (
                <div key={idx} className="relative">
                  <img src={src} alt={`preview-${idx}`} className="w-full h-24 object-cover rounded" />
                  <button type="button" onClick={() => removePreview(idx)} className="absolute top-1 right-1 bg-black/60 text-white rounded px-1">x</button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button type="submit" className="btn-accent" disabled={loading}>{loading ? 'Adding...' : 'Add Item'}</Button>
            <Button type="button" variant="outline" className="border-gray-600" onClick={() => navigate('/profile')}>Cancel</Button>
          </div>
        </form>
      </div>
    </div>
  )
}
