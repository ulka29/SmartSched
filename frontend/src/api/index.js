import axios from 'axios'

const api = axios.create({
  baseURL: '/api/v1',
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// Auth
export const register = (data) => api.post('/auth/register', data)
export const login = (data) => api.post('/auth/login', data)

// Users
export const getMe = () => api.get('/users/me')

// Providers
export const onboardProvider = (data) => api.post('/providers/onboard', data)
export const listProviders = (params) => api.get('/providers', { params })
export const getProvider = (id) => api.get(`/providers/${id}`)
export const getAvailableSlots = (id, date) =>
  api.get(`/providers/${id}/available-slots`, { params: { date } })

// Bookings
export const createBooking = (data) => api.post('/bookings', data)
export const getMyBookings = () => api.get('/bookings/my')
export const getBooking = (id) => api.get(`/bookings/${id}`)
export const confirmBooking = (id) => api.patch(`/bookings/${id}/confirm`)
export const cancelBooking = (id) => api.patch(`/bookings/${id}/cancel`)

// Blocked Dates
export const blockDate = (data) => api.post('/blocked-dates', data)
export const getBlockedDates = () => api.get('/blocked-dates')
export const unblockDate = (id) => api.delete(`/blocked-dates/${id}`)

export default api
