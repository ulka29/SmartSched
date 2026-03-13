import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { getMyBookings, cancelBooking, confirmBooking } from '../api'
import { format } from 'date-fns'
import { useAuth } from '../context/AuthContext'

function StatusBadge({ status }) {
  console.log(status)
  let s = status;
  if(s == "BOOKED"){
    s = "Requested"
  }
  
  return <span className={`badge badge-${status.toLowerCase()}`}>{s}</span>
}

export default function AppointmentsPage() {
  const { user } = useAuth()
  const [bookings, setBookings] = useState({ as_client: [], as_provider: [] })
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('client')

  const loadBookings = () => {
    getMyBookings()
      .then(res => setBookings(res.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => { loadBookings() }, [])

  const handleCancel = async (id) => {
    if (!confirm('Cancel this appointment?')) return
    try {
      await cancelBooking(id)
      toast.success('Appointment cancelled')
      loadBookings()
    } catch { toast.error('Failed to cancel') }
  }

  const handleConfirm = async (id) => {
    try {
      await confirmBooking(id)
      toast.success('Appointment confirmed')
      loadBookings()
    } catch { toast.error('Failed to confirm') }
  }

  const tabs = [
    { key: 'client', label: 'My Bookings', data: bookings.as_client },
    ...(user?.is_provider ? [{ key: 'provider', label: 'Client Bookings', data: bookings.as_provider }] : []),
  ]

  if (loading) return <div className="loading-spinner"><div className="spinner" /></div>

  const current = tabs.find(t => t.key === activeTab)

  return (
    <div className="page" style={{ padding: '48px 0' }}>
      <div className="container">
        <div className="page-header">
          <h1>Appointments</h1>
          <p>Manage all your bookings in one place</p>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '4px', marginBottom: '32px' }}>
          {tabs.map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              style={{
                padding: '10px 20px', borderRadius: '8px', fontSize: '14px', fontWeight: 600,
                border: '1px solid',
                borderColor: activeTab === tab.key ? 'var(--accent)' : 'var(--border)',
                background: activeTab === tab.key ? 'var(--accent-glow)' : 'transparent',
                color: activeTab === tab.key ? 'var(--accent-light)' : 'var(--text-secondary)',
                transition: 'all var(--transition)',
              }}
            >
              {tab.label} ({tab.data.length})
            </button>
          ))}
        </div>

        {current.data.length === 0 ? (
          <div className="empty-state">
            <div className="icon">📭</div>
            <h3>No appointments yet</h3>
            {activeTab === 'client' && (
              <div style={{ marginTop: '16px' }}>
                <Link to="/providers" className="btn btn-primary btn-sm">Find Providers</Link>
              </div>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {current.data.map(b => (
              <div key={b.id} className="card" style={{
                display: 'flex', justifyContent: 'space-between',
                alignItems: 'center', flexWrap: 'wrap', gap: '12px'
              }}>
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 600, marginBottom: '4px' }}>
                    {activeTab === 'client' ? b.provider_name : b.client_name}
                  </p>
                  {/* added badge */}
                  <p style={{ fontWeight: 600, marginBottom: '4px' }}>
                    <StatusBadge status={b.status} />
                  </p>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
                    {format(new Date(b.start_time), 'EEEE, MMMM d, yyyy • h:mm a')}
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  
                  
                  {b.status !== 'CANCELLED' && activeTab === 'provider' && b.status === 'BOOKED' && (
                    <button onClick={() => handleConfirm(b.id)} className="btn btn-outline btn-sm " style={{color: 'var(--success)'}}>
                      Confirm
                    </button>
                  )}
                  {b.status !== 'CANCELLED' && (
                    <button onClick={() => handleCancel(b.id)} className="btn btn-outline btn-sm" style={{color: 'var(--danger)'}}>
                      Cancel
                    </button>
                  )}

                  {/* <StatusBadge status={b.status} /> */}

                  <Link to={`/appointments/${b.id}`} className="btn btn-outline btn-sm">
                    Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
