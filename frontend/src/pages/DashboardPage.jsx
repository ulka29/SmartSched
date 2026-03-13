import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getMyBookings } from '../api'
import { format } from 'date-fns'

// function StatusBadge({ status }) {
//   return (
//     <span className={`badge badge-${status.toLowerCase()}`}>{status}</span>
//   )
// }


function StatusBadge({ status }) {
  
  let s = status;
  if(s == "BOOKED"){
    s = "Requested"
  }
  
  return <span className={`badge badge-${status.toLowerCase()}`}>{s}</span>
}

function BookingCard({ booking, type }) {
  const title = type === 'client' ? booking.provider_name : booking.client_name
  return (
    <Link to={`/appointments/${booking.id}`} style={{ textDecoration: 'none' }}>
      <div className="card" style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '16px 20px', cursor: 'pointer'
      }}>
        <div>
          <p style={{ fontWeight: 600, marginBottom: '4px' }}>{title}</p>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
            {format(new Date(booking.start_time), 'MMM d, yyyy • h:mm a')}
          </p>
        </div>
        <StatusBadge status={booking.status} />
      </div>
    </Link>
  )
}

export default function DashboardPage() {
  const { user } = useAuth()
  const [bookings, setBookings] = useState({ as_client: [], as_provider: [] })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getMyBookings()
      .then((res) => setBookings(res.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const upcomingClient = bookings.as_client.filter(b => b.status !== 'CANCELLED').slice(0, 5)
  const upcomingProvider = bookings.as_provider.filter(b => b.status !== 'CANCELLED').slice(0, 5)

  return (
    <div className="page" style={{ padding: '48px 0' }}>
      <div className="container">
        {/* Header */}
        <div style={{ marginBottom: '48px' }}>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '8px' }}>
            Hello, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem' }}>
            {user?.is_provider
              ? 'You are registered as a provider and a client.'
              : "You're logged in as a client."}
          </p>
        </div>

        {/* Quick Actions */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '48px', flexWrap: 'wrap' }}>
          <Link to="/providers" className="btn btn-primary">
            Find Providers
          </Link>
          {!user?.is_provider && (
            <Link to="/become-provider" className="btn btn-outline">
              Become a Provider
            </Link>
          )}
          {user?.is_provider && (
            <Link to="/block-day" className="btn btn-outline">
              🚫 Block a Day
            </Link>
          )}
        </div>

        {/* Stats */}
        <div className="grid-3" style={{ marginBottom: '48px' }}>
          <StatCard
            label="As Client"
            value={bookings.as_client.length}
            icon="📅"
            sub="Total Bookings"
          />
          {user?.is_provider && (
            <StatCard
              label="As Provider"
              value={bookings.as_provider.length}
              icon="🧑‍⚕️"
              sub="Received Bookings"
            />
          )}
          <StatCard
            label="Confirmed"
            value={[...bookings.as_client, ...bookings.as_provider].filter(b => b.status === 'CONFIRMED').length}
            icon="✅"
            sub="Appointments"
          />
        </div>

        {/* Bookings as Client */}
        <section style={{ marginBottom: '40px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 style={{ fontSize: '1.2rem' }}>Your Upcoming Appointments</h2>
            <Link to="/appointments" style={{ color: 'var(--accent-light)', fontSize: '13px' }}>View all →</Link>
          </div>
          {loading ? (
            <div className="loading-spinner"><div className="spinner" /></div>
          ) : upcomingClient.length === 0 ? (
            <div className="empty-state">
              <div className="icon">📭</div>
              <h3>No upcoming appointments</h3>
              <p>Find a provider and book your first appointment</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {upcomingClient.map(b => <BookingCard key={b.id} booking={b} type="client" />)}
            </div>
          )}
        </section>

        {/* Bookings as Provider */}
        {user?.is_provider && (
          <section>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h2 style={{ fontSize: '1.2rem' }}>Incoming Client Bookings</h2>
              <Link to="/appointments" style={{ color: 'var(--accent-light)', fontSize: '13px' }}>View all →</Link>
            </div>
            {upcomingProvider.length === 0 ? (
              <div className="empty-state">
                <div className="icon">📬</div>
                <h3>No incoming bookings yet</h3>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {upcomingProvider.map(b => <BookingCard key={b.id} booking={b} type="provider" />)}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  )
}

function StatCard({ label, value, icon, sub }) {
  return (
    <div className="card" style={{ textAlign: 'center', padding: '28px' }}>
      <div style={{ fontSize: '28px', marginBottom: '8px' }}>{icon}</div>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 800, color: 'var(--accent-light)' }}>
        {value}
      </div>
      
      <div style={{ color: 'var(--text-primary)', fontSize: '15px', marginTop: '4px' }}>{sub}</div>
      <div style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '4px' }}>{label} </div>
    </div>
  )
}
