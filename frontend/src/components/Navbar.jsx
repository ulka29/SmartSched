import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const isActive = (path) => location.pathname === path

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 100,
      background: 'rgba(255,255,255,0.8)',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid var(--border)',
      // boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
      height: '70px',
    }}>
      <div className="container" style={{
        display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', height: '100%'
      }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: 32, height: 32,
            background: 'linear-gradient(135deg, var(--accent), var(--accent-light))',
            borderRadius: '8px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '16px'
          }}>⚡</div>
          <span style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 800, fontSize: '1.2rem',
            letterSpacing: '-0.02em',
            color: 'var(--text-primary)'
          }}>SmartSched</span>
        </Link>

        {user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <NavLink to="/dashboard" active={isActive('/dashboard')}>Dashboard</NavLink>
            <NavLink to="/providers" active={isActive('/providers')}>Find Providers</NavLink>
            <NavLink to="/appointments" active={isActive('/appointments')}>Appointments</NavLink>
            {user.is_provider && (
              <NavLink to="/block-day" active={isActive('/block-day')}>Block Day</NavLink>
            )}
            {!user.is_provider && (
              <Link to="/become-provider" className="btn btn-outline btn-sm">
                Become Provider
              </Link>
            )}
            <div style={{
              display: 'flex', alignItems: 'center', gap: '12px',
              marginLeft: '8px', paddingLeft: '16px',
              borderLeft: '1px solid var(--border)'
            }}>
              <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                {user.name.split(' ')[0]}
              </span>
              <button onClick={handleLogout} style={{
                background: 'transparent',
                color: 'var(--text-muted)',
                fontSize: '13px', padding: '6px 12px',
                border: '1px solid var(--border)',
                borderRadius: '6px',
                transition: 'all var(--transition)',
              }}
                onMouseOver={e => { e.target.style.color = 'var(--danger)'; e.target.style.borderColor = 'var(--danger)33' }}
                onMouseOut={e => { e.target.style.color = 'var(--text-muted)'; e.target.style.borderColor = 'var(--border)' }}
              >
                Logout
              </button>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: '8px' }}>
            <Link to="/login" className="btn btn-outline btn-sm">Login</Link>
            <Link to="/register" className="btn btn-primary btn-sm">Sign Up</Link>
          </div>
        )}
      </div>
    </nav>
  )
}

function NavLink({ to, children, active }) {
  return (
    <Link to={to} style={{
      padding: '6px 14px',
      borderRadius: '6px',
      fontSize: '14px',
      fontWeight: 500,
      color: active ? 'var(--accent-light)' : 'var(--text-secondary)',
      background: active ? 'var(--accent-glow)' : 'transparent',
      transition: 'all var(--transition)',
    }}>
      {children}
    </Link>
  )
}
