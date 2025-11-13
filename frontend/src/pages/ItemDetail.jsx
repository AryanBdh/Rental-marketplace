import React, { useEffect, useMemo, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import Header from '../components/HeaderComponent'
import Button from '../components/ui/Button'
import { ArrowLeft } from 'lucide-react'
import toast from 'react-hot-toast'

// Small helper to format date as YYYY-MM-DD
const toISODate = (d) => {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

// check if a date (Date) is in any booked ranges
const isDateBooked = (date, bookings) => {
  const t = toISODate(date)
  return bookings.some((b) => {
    // expect booking ranges in {startDate, endDate} ISO strings
    const start = b.startDate ? b.startDate.split('T')[0] : b.startDate
    const end = b.endDate ? b.endDate.split('T')[0] : b.endDate
    if (!start || !end) return false
    return t >= start && t <= end
  })
}

const ItemDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [item, setItem] = useState(null)
  const [bookings, setBookings] = useState([]) // array of {startDate, endDate}
  const [loading, setLoading] = useState(true)

  // calendar state
  const today = useMemo(() => new Date(), [])
  const [viewMonth, setViewMonth] = useState(today.getMonth())
  const [viewYear, setViewYear] = useState(today.getFullYear())

  // selection
  const [startDate, setStartDate] = useState(null)
  const [endDate, setEndDate] = useState(null)
  const [requesting, setRequesting] = useState(false)

  useEffect(() => {
    async function fetchItem() {
      setLoading(true)
      try {
        const res = await fetch(`/api/items/${id}`)
        if (res.ok) {
          const data = await res.json()
          setItem(data)
          // if API returns bookings on same object, use them
          if (Array.isArray(data.bookings) && data.bookings.length) {
            setBookings(
              data.bookings.map((b) => ({ startDate: b.startDate || b.from, endDate: b.endDate || b.to }))
            )
          } else {
            // otherwise try to fetch bookings for this item
            const br = await fetch(`/api/bookings/item/${id}`)
            if (br.ok) {
              const bk = await br.json()
              setBookings(
                Array.isArray(bk)
                  ? bk.map((b) => ({ startDate: b.startDate || b.from, endDate: b.endDate || b.to }))
                  : []
              )
            }
          }
        } else {
          // fallback mock
          setItem({ _id: id, name: 'Sample Item', price: 25, description: 'A lovely item for rent', images: [] })
          setBookings([])
        }
      } catch (err) {
        console.error('Item fetch error', err)
        setItem({ _id: id, name: 'Sample Item', price: 25, description: 'A lovely item for rent', images: [] })
        setBookings([])
      } finally {
        setLoading(false)
      }
    }

    fetchItem()
  }, [id])

  // Generate calendar days for month view
  const calendar = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1)
    const startDay = firstOfMonth.getDay() // 0=Sun
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()

    const days = []
    // pad for first week
    for (let i = 0; i < startDay; i++) days.push(null)
    for (let d = 1; d <= daysInMonth; d++) days.push(new Date(viewYear, viewMonth, d))
    return days
  }, [viewMonth, viewYear])

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11)
      setViewYear((y) => y - 1)
    } else {
      setViewMonth((m) => m - 1)
    }
  }
  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0)
      setViewYear((y) => y + 1)
    } else {
      setViewMonth((m) => m + 1)
    }
  }

  const handleDayClick = (day) => {
    if (!day) return
    const iso = toISODate(day)
    // can't select past dates or already booked dates
    const todayISO = toISODate(new Date())
    if (iso < todayISO) return
    if (isDateBooked(day, bookings)) return

    if (!startDate || (startDate && endDate)) {
      setStartDate(iso)
      setEndDate(null)
      return
    }

    // try to set end date (must be >= startDate and not include booked days)
    if (iso < startDate) {
      // reset start
      setStartDate(iso)
      setEndDate(null)
      return
    }

    // check that the whole range doesn't intersect bookings
    const s = new Date(startDate)
    const e = new Date(iso)
    let intersects = false
    for (let d = new Date(s); d <= e; d.setDate(d.getDate() + 1)) {
      if (isDateBooked(d, bookings)) {
        intersects = true
        break
      }
    }
    if (intersects) {
      toast.error('Selected range includes unavailable days. Please pick another range.')
      return
    }

    setEndDate(iso)
  }

  const handleRequest = async () => {
    if (!startDate || !endDate) {
      toast.error('Please select a start and end date')
      return
    }
    try {
      setRequesting(true)
      const token = localStorage.getItem('token')
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ itemId: id, startDate, endDate }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Booking failed')
      toast.success(data.message || 'Booking requested successfully')
      // optionally redirect to bookings page
      setTimeout(() => navigate('/bookings'), 800)
    } catch (err) {
      console.error('Booking error', err)
      toast.error(err.message || 'Failed to request booking')
    } finally {
      setRequesting(false)
    }
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center text-white">Loading item...</div>

  return (
    <div className="min-h-screen bg-[#0f1420] text-white">
      <Header />
      <div className="max-w-6xl mx-auto p-6">
        <div className="mb-4">
          <Link to="/browse" className="inline-flex items-center gap-2 text-gray-300 hover:text-white">
            <ArrowLeft className="h-4 w-4" /> Back to Browse
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 bg-[#162337] rounded-lg p-4">
            {/* Image gallery (simple) */}
            <div className="w-full h-80 bg-gray-800 rounded mb-4 flex items-center justify-center overflow-hidden">
              {item.images && item.images.length > 0 ? (
                <img src={item.images[0]} alt={item.name} className="object-cover w-full h-full" />
              ) : (
                <div className="text-gray-400">No image</div>
              )}
            </div>

            <h1 className="text-2xl font-semibold mb-2">{item.name}</h1>
            <div className="text-sm text-gray-400 mb-4">{item.description}</div>
            <div className="flex items-center gap-4">
              <div className="text-3xl font-bold text-accent">Rs. {item.price}</div>
              <div className={`px-2 py-1 rounded text-sm ${item.availability ? 'bg-green-600' : 'bg-slate-600'}`}>
                {item.availability ? 'Available' : 'Unavailable'}
              </div>
            </div>

            {/* Additional details area */}
            <div className="mt-6">
              <h3 className="font-semibold mb-2">Details</h3>
              <p className="text-sm text-gray-300">{item.longDescription || 'No additional details provided.'}</p>
            </div>
          </div>

          <aside className="bg-[#162337] rounded-lg p-4">
            <h3 className="font-semibold mb-3">Availability</h3>

            <div className="flex items-center justify-between mb-3">
              <button onClick={prevMonth} className="px-2 py-1 bg-white/5 rounded">Prev</button>
              <div className="text-sm font-medium">{new Date(viewYear, viewMonth).toLocaleString(undefined, { month: 'long', year: 'numeric' })}</div>
              <button onClick={nextMonth} className="px-2 py-1 bg-white/5 rounded">Next</button>
            </div>

            <div className="grid grid-cols-7 gap-1 text-xs text-center mb-2">
              {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d) => (
                <div key={d} className="text-gray-400">{d}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {calendar.map((day, idx) => {
                if (!day) return <div key={idx} className="h-10" />
                const iso = toISODate(day)
                const past = iso < toISODate(new Date())
                const booked = isDateBooked(day, bookings)
                const selected = startDate && iso === startDate || endDate && iso === endDate || (startDate && endDate && iso >= startDate && iso <= endDate)

                let cls = 'h-10 flex items-center justify-center rounded cursor-pointer '
                if (past || booked) cls += 'bg-slate-700 text-gray-400 cursor-not-allowed'
                else if (selected) cls += 'bg-accent text-black font-semibold'
                else cls += 'bg-white/5 text-gray-200 hover:bg-white/10'

                return (
                  <div key={idx} onClick={() => handleDayClick(day)} className={cls}>
                    {day.getDate()}
                  </div>
                )
              })}
            </div>

            <div className="mt-4">
              <div className="text-sm text-gray-300 mb-2">Selected</div>
              <div className="text-sm">
                {startDate ? (<span>From: <strong className="text-white">{startDate}</strong></span>) : <span className="text-gray-400">Start date</span>}
              </div>
              <div className="text-sm">
                {endDate ? (<span>To: <strong className="text-white">{endDate}</strong></span>) : <span className="text-gray-400">End date</span>}
              </div>

              <div className="mt-4">
                <Button className="w-full btn-accent" onClick={handleRequest} disabled={requesting || !startDate || !endDate}>
                  {requesting ? 'Requesting...' : 'Request to Rent'}
                </Button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}

export default ItemDetail
