import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { getBooking, confirmBooking, cancelBooking } from '../api'
import { format } from 'date-fns'
import { useAuth } from '../context/AuthContext'

export default function BookingDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)

  const load = () => {
    getBooking(id)
      .then(res => setBooking(res.data))
      .catch(() => navigate('/appointments'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [id])

  const handleConfirm = async () => {
    try {
      await confirmBooking(id)
      toast.success('Confirmed!')
      load()
    } catch { toast.error('Failed') }
  }

  const handleCancel = async () => {
    if (!confirm('Cancel this appointment?')) return
    try {
      await cancelBooking(id)
      toast.success('Cancelled')
      load()
    } catch { toast.error('Failed') }
  }

  if (loading) return <div className="loading-spinner"><div className="spinner" /></div>
  if (!booking) return null

  const isProvider = user?.is_provider

  return (
    <div className="page" style={{ padding: '48px 0' }}>
      <div className="container" style={{ maxWidth: '600px' }}>
        <button onClick={() => navigate(-1)} className="btn btn-outline btn-sm" style={{ marginBottom: '32px' }}>
          ← Back
        </button>

        <div className="card" style={{ padding: '36px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px' }}>
            <h1 style={{ fontSize: '1.5rem' }}>Booking #{booking.id}</h1>
            <span className={`badge badge-${booking.status.toLowerCase()}`}>{booking.status}</span>
          </div>

          {/* Time Info */}
          <div style={{
            background: 'var(--bg-elevated)', border: '1px solid var(--border)',
            borderRadius: '10px', padding: '20px', marginBottom: '24px'
          }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '12px', fontWeight: 600,
              textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px' }}>📅 Appointment Time</p>
            <p style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '4px' }}>
              {format(new Date(booking.start_time), 'EEEE, MMMM d, yyyy')}
            </p>
            <p style={{ color: 'var(--text-secondary)' }}>
              {format(new Date(booking.start_time), 'h:mm a')} → {format(new Date(booking.end_time), 'h:mm a')}
            </p>
          </div>

          {/* Client Info */}
          <div style={{
            background: 'var(--bg-elevated)', border: '1px solid var(--border)',
            borderRadius: '10px', padding: '20px', marginBottom: '32px'
          }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '12px', fontWeight: 600,
              textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '12px' }}>👤 Client Details</p>
            <p style={{ fontWeight: 600, marginBottom: '4px' }}>{booking.client.name}</p>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>{booking.client.email}</p>
          </div>

          {/* Actions */}
          {booking.status !== 'CANCELLED' && (
            <div style={{ display: 'flex', gap: '12px' }}>
              {isProvider && booking.status === 'BOOKED' && (
                <button onClick={handleConfirm} className="btn btn-success">
                  ✅ Confirm
                </button>
              )}
              <button onClick={handleCancel} className="btn btn-outline" style={{color: 'var(--danger)'}}>
                ✗ Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
