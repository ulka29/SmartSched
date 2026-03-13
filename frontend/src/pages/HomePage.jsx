import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function HomePage() {
  const { user } = useAuth()

  return (
    <div style={{ minHeight: 'calc(100vh - 70px)', display: 'flex', flexDirection: 'column' }}>
      {/* Hero */}
      <div style={{
        flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '80px 24px',
        background: 'radial-gradient(ellipse at 50% 0%, var(--accent-glow) 0%, transparent 60%)',
        textAlign: 'center'
      }}>
        <div style={{ maxWidth: '700px' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            padding: '6px 16px', borderRadius: '20px',
            border: '1px solid var(--accent)44',
            background: 'var(--accent-glow)',
            marginBottom: '32px',
            fontSize: '13px', fontWeight: 600, color: 'var(--accent-light)'
          }}>
            ⚡ Smart Scheduling Platform
          </div>

          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(2.5rem, 6vw, 4rem)',
            fontWeight: 800,
            lineHeight: 1.1,
            letterSpacing: '-0.03em',
            marginBottom: '24px',
          }}>
            Schedule appointments<br />
            <span style={{
              background: 'linear-gradient(90deg, var(--accent), var(--accent-light))',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>
              without the friction
            </span>
          </h1>

          <p style={{
            fontSize: '1.15rem', color: 'var(--text-secondary)',
            lineHeight: '1.7', marginBottom: '40px'
          }}>
            Find professionals, book slots instantly, and manage your schedule — all in one place.
            Providers get full control over their availability.
          </p>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            {user ? (
              <>
                <Link to="/dashboard" className="btn btn-primary" style={{ padding: '14px 32px' }}>
                  Go to Dashboard
                </Link>
                <Link to="/providers" className="btn btn-outline" style={{ padding: '14px 32px' }}>
                  Find Providers
                </Link>
              </>
            ) : (
              <>
                <Link to="/register" className="btn btn-primary" style={{ padding: '14px 32px' }}>
                  Get Started Free
                </Link>
                <Link to="/login" className="btn btn-outline" style={{ padding: '14px 32px' }}>
                  Sign In
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Features */}
      <div style={{ padding: '80px 24px', borderTop: '1px solid var(--border)' }}>
        <div className="container">
          <div className="grid-3">
            {[
              { icon: '🔍', title: 'Find Professionals', desc: 'Search by name or occupation and discover verified providers.' },
              { icon: '📅', title: 'Instant Booking', desc: 'See real-time available slots and book in seconds.' },
              { icon: '⚡', title: 'Become a Provider', desc: 'Set your schedule, slot duration, and start accepting clients.' },
            ].map((f) => (
              <div key={f.title} className="card" style={{ padding: '32px', textAlign: 'center' }}>
                <div style={{ fontSize: '32px', marginBottom: '16px' }}>{f.icon}</div>
                <h3 style={{ marginBottom: '10px', fontSize: '1.1rem' }}>{f.title}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: '1.6' }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
