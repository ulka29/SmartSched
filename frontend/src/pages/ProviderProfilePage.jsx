import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getProvider } from '../api'

export default function ProviderProfilePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [provider, setProvider] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getProvider(id)
      .then(res => setProvider(res.data))
      .catch(() => navigate('/providers'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <div className="loading-spinner"><div className="spinner" /></div>
  if (!provider) return null

  return (
    <div className="page" style={{ padding: '48px 0' }}>
      <div className="container" style={{ maxWidth: '700px' }}>
        <button onClick={() => navigate(-1)} className="btn btn-outline btn-sm" style={{ marginBottom: '32px' }}>
          ← Back
        </button>

        <div className="card" style={{ padding: '40px' }}>
          {/* Avatar */}
          <div style={{
            width: 80, height: 80, borderRadius: '20px',
            background: 'linear-gradient(135deg, var(--accent), var(--accent-light))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '36px', marginBottom: '24px'
          }}>🧑‍⚕️</div>

          <h1 style={{ fontSize: '1.8rem', marginBottom: '6px' }}>{provider.display_name}</h1>
          <p style={{ color: 'var(--accent-light)', fontWeight: 600, fontSize: '1rem', marginBottom: '16px' }}>
            {provider.occupation}
          </p>

          {provider.description && (
            <p style={{ color: 'var(--text-secondary)', lineHeight: '1.7', marginBottom: '28px' }}>
              {provider.description}
            </p>
          )}

          <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', marginBottom: '32px' }}>
            <InfoItem label="Timezone" value={provider.timezone} icon="🌐" />
            <InfoItem label="Slot Duration" value={`${provider.slot_duration} minutes`} icon="⏱️" />
          </div>

          <button
            className="btn btn-primary"
            style={{ padding: '14px 32px' }}
            onClick={() => navigate(`/book/${provider.id}`)}
          >
            📅 Book Appointment
          </button>
        </div>
      </div>
    </div>
  )
}

function InfoItem({ label, value, icon }) {
  return (
    <div style={{
      background: 'var(--bg-elevated)',
      border: '1px solid var(--border)',
      borderRadius: '10px',
      padding: '12px 18px',
    }}>
      <p style={{ color: 'var(--text-muted)', fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '4px' }}>{icon} {label}</p>
      <p style={{ fontWeight: 600, fontSize: '14px' }}>{value}</p>
    </div>
  )
}
