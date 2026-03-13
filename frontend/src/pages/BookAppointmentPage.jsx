import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { getProvider, getAvailableSlots, createBooking } from '../api'
import { format, addDays } from 'date-fns'

export default function BookAppointmentPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [provider, setProvider] = useState(null)
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [slots, setSlots] = useState([])
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [loadingSlots, setLoadingSlots] = useState(false)
  const [booking, setBooking] = useState(false)

  useEffect(() => {
    getProvider(id).then(res => setProvider(res.data))
  }, [id])

  useEffect(() => {
    if (!selectedDate) return
    setLoadingSlots(true)
    setSelectedSlot(null)
    getAvailableSlots(id, selectedDate)
      .then(res => setSlots(res.data))
      .catch(err => {
        setSlots([])
        if (err.response?.status === 400) toast.error(err.response.data.detail)
      })
      .finally(() => setLoadingSlots(false))
  }, [selectedDate, id])

  const handleBook = async () => {
    if (!selectedSlot) return
    setBooking(true)
    try {
      await createBooking({ provider_id: Number(id), start_time: selectedSlot.start_time })
      toast.success('Appointment Requested!')
      navigate('/appointments')
    } catch (err) {
      if (err.response?.status === 409) toast.error('Slot already taken! Please pick another.')
      else toast.error(err.response?.data?.detail || 'Booking failed')
    } finally {
      setBooking(false)
    }
  }

  // Generate next 30 days
  const dateOptions = Array.from({ length: 30 }, (_, i) => {
    const d = addDays(new Date(), i)
    return { value: format(d, 'yyyy-MM-dd'), label: format(d, 'EEE, MMM d') }
  })

  return (
    <div className="page" style={{ padding: '48px 0' }}>
      <div className="container" style={{ maxWidth: '800px' }}>
        <button onClick={() => navigate(-1)} className="btn btn-outline btn-sm" style={{ marginBottom: '32px' }}>
          ← Back
        </button>

        <div className="page-header">
          <h1>Book Appointment</h1>
          {provider && <p>with <strong style={{ color: 'var(--accent-light)' }}>{provider.display_name}</strong> · {provider.occupation}</p>}
        </div>

        {/* Step 1: Date */}
        <div className="card" style={{ marginBottom: '24px' }}>
          <h3 style={{ marginBottom: '16px', fontSize: '0.95rem', color: 'var(--text-secondary)' }}>
            Step 1 — Select a Date
          </h3>
          <select
            className="input"
            value={selectedDate}
            onChange={e => setSelectedDate(e.target.value)}
          >
            {dateOptions.map(d => (
              <option key={d.value} value={d.value}>{d.label}</option>
            ))}
          </select>
        </div>

        {/* Step 2: Slots */}
        <div className="card" style={{ marginBottom: '24px' }}>
          <h3 style={{ marginBottom: '16px', fontSize: '0.95rem', color: 'var(--text-secondary)' }}>
            Step 2 — Pick a Time Slot
          </h3>
          {loadingSlots ? (
            <div className="loading-spinner"><div className="spinner" /></div>
          ) : slots.length === 0 ? (
            <div className="empty-state" style={{ padding: '32px' }}>
              <div className="icon">🚫</div>
              <h3>No slots available</h3>
              <p>This day may be blocked or not a working day</p>
            </div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
              gap: '10px'
            }}>
              {slots.map((slot, i) => {
                const time = format(new Date(slot.start_time), 'h:mm a')
                const isSelected = selectedSlot?.start_time === slot.start_time
                return (
                  <button
                    key={i}
                    onClick={() => setSelectedSlot(slot)}
                    style={{
                      padding: '12px', borderRadius: '8px', fontSize: '14px', fontWeight: 600,
                      border: '1px solid',
                      borderColor: isSelected ? 'var(--accent)' : 'var(--border)',
                      background: isSelected ? 'var(--accent-glow)' : 'var(--bg-elevated)',
                      color: isSelected ? 'var(--accent-light)' : 'var(--text-primary)',
                      transition: 'all var(--transition)',
                    }}
                    onMouseOver={e => { if (!isSelected) e.currentTarget.style.borderColor = 'var(--border-hover)' }}
                    onMouseOut={e => { if (!isSelected) e.currentTarget.style.borderColor = 'var(--border)' }}
                  >
                    {time}
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Step 3: Confirm */}
        {selectedSlot && (
          <div className="card fade-in" style={{ background: 'var(--accent-glow)' }}>
            <h3 style={{ marginBottom: '12px', fontSize: '0.95rem', color: 'var(--text-secondary)' }}>
              Step 3 — Confirm
            </h3>
            <p style={{ marginBottom: '16px' }}>
              📅 <strong>{format(new Date(selectedSlot.start_time), 'EEEE, MMMM d')}</strong> at{' '}
              <strong>{format(new Date(selectedSlot.start_time), 'h:mm a')}</strong>
              {' '}→ <strong>{format(new Date(selectedSlot.end_time), 'h:mm a')}</strong>
            </p>
            <button
              className="btn btn-primary"
              onClick={handleBook}
              disabled={booking}
              style={{ padding: '12px 28px' }}
            >
              {booking ? 'Booking...' : '✅ Request Appointment'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
