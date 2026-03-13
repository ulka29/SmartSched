import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { onboardProvider } from '../api'
import { useAuth } from '../context/AuthContext'

const DAYS = [
  { label: 'Mon', value: 1 },
  { label: 'Tue', value: 2 },
  { label: 'Wed', value: 3 },
  { label: 'Thu', value: 4 },
  { label: 'Fri', value: 5 },
  { label: 'Sat', value: 6 },
  { label: 'Sun', value: 7 },
]

const TIMEZONES = [
  'UTC', 'Asia/Kolkata', 'Asia/Dubai', 'America/New_York',
  'America/Chicago', 'America/Los_Angeles', 'Europe/London',
  'Europe/Paris', 'Australia/Sydney',
]

export default function BecomeProviderPage() {
  const { refreshUser } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    display_name: '',
    occupation: '',
    description: '',
    timezone: 'Asia/Kolkata',
    working_days: [1, 2, 3, 4, 5],
    start_time: '09:00',
    end_time: '17:00',
    slot_duration: 30,
    break_start: '13:00',
    break_end: '14:00',
  })

  const toggleDay = (day) => {
    setForm(f => ({
      ...f,
      working_days: f.working_days.includes(day)
        ? f.working_days.filter(d => d !== day)
        : [...f.working_days, day].sort(),
    }))
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(f => ({ ...f, [name]: name === 'slot_duration' ? Number(value) : value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.working_days.length === 0) {
      toast.error('Select at least one working day')
      return
    }
    setLoading(true)
    try {
      await onboardProvider(form)
      await refreshUser()
      toast.success('Provider profile created!')
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to create profile')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page" style={{ padding: '48px 0' }}>
      <div className="container" style={{ maxWidth: '700px' }}>
        <div className="page-header">
          <h1>Become a Provider ⚡</h1>
          <p>Set up your provider profile and start accepting appointments</p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          {/* Basic Info */}
          <Section title="Basic Information">
            <div className="grid-2">
              <div className="input-group">
                <label>Display Name</label>
                <input className="input" name="display_name" placeholder="Dr. Ulka Patel"
                  value={form.display_name} onChange={handleChange} required />
              </div>
              <div className="input-group">
                <label>Occupation</label>
                <input className="input" name="occupation" placeholder="Dentist"
                  value={form.occupation} onChange={handleChange} required />
              </div>
            </div>
            <div className="input-group">
              <label>Description</label>
              <textarea className="input" name="description" rows={3}
                placeholder="Brief description about your services..."
                value={form.description} onChange={handleChange}
                style={{ resize: 'vertical' }} />
            </div>
            <div className="input-group">
              <label>Timezone</label>
              <select className="input" name="timezone" value={form.timezone} onChange={handleChange}>
                {TIMEZONES.map(tz => <option key={tz} value={tz}>{tz}</option>)}
              </select>
            </div>
          </Section>

          {/* Schedule */}
          <Section title="Working Schedule">
            <div className="input-group">
              <label>Working Days</label>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {DAYS.map(d => (
                  <button
                    key={d.value}
                    type="button"
                    onClick={() => toggleDay(d.value)}
                    style={{
                      padding: '8px 16px', borderRadius: '8px', fontSize: '13px', fontWeight: 600,
                      border: '1px solid',
                      borderColor: form.working_days.includes(d.value) ? 'var(--accent)' : 'var(--border)',
                      background: form.working_days.includes(d.value) ? 'var(--accent-glow)' : 'transparent',
                      color: form.working_days.includes(d.value) ? 'var(--accent-light)' : 'var(--text-secondary)',
                      transition: 'all var(--transition)',
                    }}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid-2">
              <div className="input-group">
                <label>Start Time</label>
                <input className="input" type="time" name="start_time"
                  value={form.start_time} onChange={handleChange} required />
              </div>
              <div className="input-group">
                <label>End Time</label>
                <input className="input" type="time" name="end_time"
                  value={form.end_time} onChange={handleChange} required />
              </div>
            </div>
            <div className="input-group">
              <label>Slot Duration (minutes)</label>
              <select className="input" name="slot_duration" value={form.slot_duration} onChange={handleChange}>
                {[15, 20, 30, 45, 60, 90].map(d => (
                  <option key={d} value={d}>{d} minutes</option>
                ))}
              </select>
            </div>
          </Section>

          {/* Break */}
          <Section title="Break Time (Optional)">
            <div className="grid-2">
              <div className="input-group">
                <label>Break Start</label>
                <input className="input" type="time" name="break_start"
                  value={form.break_start} onChange={handleChange} />
              </div>
              <div className="input-group">
                <label>Break End</label>
                <input className="input" type="time" name="break_end"
                  value={form.break_end} onChange={handleChange} />
              </div>
            </div>
          </Section>

          <button type="submit" className="btn btn-primary" disabled={loading}
            style={{ alignSelf: 'flex-start', padding: '14px 32px' }}>
            {loading ? 'Creating Profile...' : 'Create Provider Profile'}
          </button>
        </form>
      </div>
    </div>
  )
}

function Section({ title, children }) {
  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <h3 style={{ fontSize: '1rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>{title}</h3>
      {children}
    </div>
  )
}
