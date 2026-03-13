import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { listProviders } from '../api'

function ProviderCard({ provider }) {
  return (
    <Link to={`/providers/${provider.id}`} style={{ textDecoration: 'none' }}>
      <div className="card" style={{ cursor: 'pointer', transition: 'all var(--transition)' }}
        onMouseOver={e => e.currentTarget.style.borderColor = 'var(--accent)'}
        onMouseOut={e => e.currentTarget.style.borderColor = 'var(--border)'}
      >
        <div style={{
          width: 48, height: 48, borderRadius: '12px',
          background: 'linear-gradient(135deg, var(--accent), var(--accent-light))',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '20px', marginBottom: '16px'
        }}>🧑‍⚕️</div>
        <h3 style={{ fontSize: '1.05rem', marginBottom: '4px' }}>{provider.display_name}</h3>
        <p style={{ color: 'var(--accent-light)', fontSize: '13px', fontWeight: 600, marginBottom: '8px' }}>
          {provider.occupation}
        </p>
        <p style={{ color: 'var(--text-muted)', fontSize: '12px' }}>🌐 {provider.timezone}</p>
        <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid var(--border)' }}>
          <span style={{ color: 'var(--accent-light)', fontSize: '13px', fontWeight: 600 }}>Book →</span>
        </div>
      </div>
    </Link>
  )
}

export default function ProvidersPage() {
  const [providers, setProviders] = useState([])
  const [search, setSearch] = useState('')
  const [occupation, setOccupation] = useState('')
  const [loading, setLoading] = useState(true)

  const fetchProviders = (params = {}) => {
    setLoading(true)
    listProviders(params)
      .then(res => setProviders(res.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchProviders() }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    fetchProviders({ search: search || undefined, occupation: occupation || undefined })
  }

  return (
    <div className="page" style={{ padding: '48px 0' }}>
      <div className="container">
        <div className="page-header">
          <h1>Find Providers</h1>
          <p>Search for professionals and book your appointment</p>
        </div>

        {/* Search */}
        <form onSubmit={handleSearch} style={{
          display: 'flex', gap: '12px', marginBottom: '40px', flexWrap: 'wrap'
        }}>
          <input
            className="input"
            placeholder="Search by name..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ flex: 1, minWidth: '200px' }}
          />
          <input
            className="input"
            placeholder="Occupation..."
            value={occupation}
            onChange={e => setOccupation(e.target.value)}
            style={{ flex: 1, minWidth: '180px' }}
          />
          <button type="submit" className="btn btn-primary">Search</button>
          <button type="button" className="btn btn-outline" onClick={() => {
            setSearch(''); setOccupation(''); fetchProviders()
          }}>Clear</button>
        </form>

        {loading ? (
          <div className="loading-spinner"><div className="spinner" /></div>
        ) : providers.length === 0 ? (
          <div className="empty-state">
            <div className="icon">🔍</div>
            <h3>No providers found</h3>
            <p>Try a different search term</p>
          </div>
        ) : (
          <div className="grid-3 fade-in">
            {providers.map(p => <ProviderCard key={p.id} provider={p} />)}
          </div>
        )}
      </div>
    </div>
  )
}
