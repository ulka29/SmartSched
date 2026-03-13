import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { blockDate, getBlockedDates, unblockDate } from '../api'
import { format } from 'date-fns'

export default function BlockDayPage() {
  const [date, setDate] = useState('')
  const [blocked, setBlocked] = useState([])
  const [loading, setLoading] = useState(false)
  const [loadingList, setLoadingList] = useState(true)

  const loadBlocked = () => {
    getBlockedDates()
      .then(res => setBlocked(res.data))
      .catch(() => {})
      .finally(() => setLoadingList(false))
  }

  useEffect(() => { loadBlocked() }, [])

  const handleBlock = async (e) => {
    e.preventDefault()
    if (!date) return
    setLoading(true)
    try {
      await blockDate({ blocked_date: date })
      toast.success(`${date} blocked`)
      setDate('')
      loadBlocked()
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to block date')
    } finally {
      setLoading(false)
    }
  }

  const handleUnblock = async (id, dateStr) => {
    try {
      await unblockDate(id)
      toast.success(`${dateStr} unblocked`)
      loadBlocked()
    } catch { toast.error('Failed') }
  }

  return (
    <div className="page" style={{ padding: '48px 0' }}>
      <div className="container" style={{ maxWidth: '600px' }}>
        <div className="page-header">
          <h1>Block a Day 🚫</h1>
          <p>Block specific dates to prevent clients from booking</p>
        </div>

        <div className="card" style={{ marginBottom: '32px' }}>
          <form onSubmit={handleBlock} style={{ display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
            <div className="input-group" style={{ flex: 1 }}>
              <label>Select Date to Block</label>
              <input
                className="input"
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                min={format(new Date(), 'yyyy-MM-dd')}
                required
              />
            </div>
            <button type="submit" className="btn btn-danger" disabled={loading} style={{ flexShrink: 0 }}>
              {loading ? 'Blocking...' : 'Block Date'}
            </button>
          </form>
        </div>

        <h2 style={{ fontSize: '1.1rem', marginBottom: '16px' }}>Blocked Dates</h2>
        {loadingList ? (
          <div className="loading-spinner"><div className="spinner" /></div>
        ) : blocked.length === 0 ? (
          <div className="empty-state">
            <div className="icon">✅</div>
            <h3>No dates blocked</h3>
            <p>All your working days are open for bookings</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {blocked.map(b => (
              <div key={b.id} className="card" style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '16px 20px'
              }}>
                <span style={{ fontWeight: 600 }}>
                  🚫 {format(new Date(b.blocked_date + 'T12:00:00'), 'EEEE, MMMM d, yyyy')}
                </span>
                <button
                  onClick={() => handleUnblock(b.id, b.blocked_date)}
                  className="btn btn-outline btn-sm"
                  style={{ color: 'var(--success)', borderColor: 'var(--success)33' }}
                >
                  Unblock
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
