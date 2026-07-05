import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
})

// Request interceptor - attach access token
api.interceptors.request.use(config => {
  const token = localStorage.getItem('accessToken')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
}, Promise.reject)

// Response interceptor - handle 401 + refresh
let isRefreshing = false
let failedQueue = []

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => error ? prom.reject(error) : prom.resolve(token))
  failedQueue = []
}

api.interceptors.response.use(
  res => res,
  async error => {
    const original = error.config
    if (error.response?.status === 401 && !original._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        }).then(token => {
          original.headers.Authorization = `Bearer ${token}`
          return api(original)
        })
      }
      original._retry = true
      isRefreshing = true
      const refreshToken = localStorage.getItem('refreshToken')
      if (!refreshToken) {
        isRefreshing = false
        window.location.href = '/login'
        return Promise.reject(error)
      }
      try {
        const { data } = await axios.post('/api/auth/refresh', { refreshToken })
        localStorage.setItem('accessToken', data.accessToken)
        localStorage.setItem('refreshToken', data.refreshToken)
        api.defaults.headers.Authorization = `Bearer ${data.accessToken}`
        processQueue(null, data.accessToken)
        original.headers.Authorization = `Bearer ${data.accessToken}`
        return api(original)
      } catch (refreshError) {
        processQueue(refreshError)
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
        window.location.href = '/login'
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }
    return Promise.reject(error)
  }
)

export default api

// ─── Service modules ──────────────────────────────────────────

export const authService = {
  login: (d) => api.post('/auth/login', d),
  register: (d) => api.post('/auth/register', d),
  logout: (refreshToken) => api.post('/auth/logout', { refreshToken }),
  getMe: () => api.get('/auth/me'),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, data) => api.post(`/auth/reset-password/${token}`, data),
  verifyEmail: (token) => api.get(`/auth/verify-email/${token}`),
  changePassword: (d) => api.post('/auth/change-password', d),
}

export const userService = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (d) => api.put('/users/profile', d),
  uploadAvatar: (file) => {
    const fd = new FormData(); fd.append('avatar', file)
    return api.post('/users/avatar', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
  },
  getDashboard: () => api.get('/users/dashboard'),
}

export const doctorService = {
  search: (params) => api.get('/doctors/search', { params }),
  getProfile: (id) => api.get(`/doctors/${id}`),
  getMyProfile: () => api.get('/doctors/my-profile'),
  createOrUpdate: (d) => api.post('/doctors/profile', d),
  updateAvailability: (d) => api.put('/doctors/availability', d),
  getAvailableSlots: (params) => api.get('/appointments/slots', { params }),
  getDashboard: () => api.get('/doctors/dashboard'),
  getSpecializations: () => api.get('/doctors/specializations'),
  uploadDocuments: (files) => {
    const fd = new FormData(); files.forEach(f => fd.append('documents', f))
    return api.post('/doctors/documents', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
  },
}

export const appointmentService = {
  book: (d) => api.post('/appointments', d),
  getMyAppointments: (params) => api.get('/appointments/my', { params }),
  getDoctorAppointments: (params) => api.get('/appointments/doctor', { params }),
  getOne: (id) => api.get(`/appointments/${id}`),
  updateStatus: (id, d) => api.patch(`/appointments/${id}/status`, d),
  reschedule: (id, d) => api.put(`/appointments/${id}/reschedule`, d),
  getSlots: (params) => api.get('/appointments/slots', { params }),
  addChatMessage: (id, d) => api.post(`/appointments/${id}/chat`, d),
}

export const paymentService = {
  createStripeIntent: (d) => api.post('/payments/stripe/intent', d),
  createRazorpayOrder: (d) => api.post('/payments/razorpay/order', d),
  verifyRazorpay: (d) => api.post('/payments/razorpay/verify', d),
  getMyPayments: (params) => api.get('/payments/my', { params }),
  refund: (id, d) => api.post(`/payments/${id}/refund`, d),
}

export const aiService = {
  chat: (d) => api.post('/ai/chat', d),
  analyzeSymptoms: (symptoms) => api.post('/ai/symptoms', { symptoms }),
  getHistory: () => api.get('/ai/history'),
  getSession: (sid) => api.get(`/ai/session/${sid}`),
  deleteSession: (sid) => api.delete(`/ai/session/${sid}`),
}

export const reviewService = {
  create: (d) => api.post('/reviews', d),
  getDoctorReviews: (doctorId, params) => api.get(`/reviews/doctor/${doctorId}`, { params }),
  getMyReviews: () => api.get('/reviews/my'),
}

export const prescriptionService = {
  create: (d) => api.post('/prescriptions', d),
  getOne: (id) => api.get(`/prescriptions/${id}`),
  download: (id) => api.get(`/prescriptions/${id}/pdf`, { responseType: 'blob' }),
  getMyPrescriptions: () => api.get('/prescriptions/my'),
}

export const notificationService = {
  getAll: (params) => api.get('/notifications', { params }),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/read-all'),
  getUnreadCount: () => api.get('/notifications/unread-count'),
}

export const adminService = {
  getDashboard: () => api.get('/admin/dashboard'),
  getUsers: (params) => api.get('/admin/users', { params }),
  getDoctors: (params) => api.get('/admin/doctors', { params }),
  approveDoctor: (id) => api.patch(`/admin/doctors/${id}/approve`),
  rejectDoctor: (id, d) => api.patch(`/admin/doctors/${id}/reject`, d),
  getAppointments: (params) => api.get('/admin/appointments', { params }),
  getPayments: (params) => api.get('/admin/payments', { params }),
  getAnalytics: (params) => api.get('/admin/analytics', { params }),
  updateUser: (id, d) => api.put(`/admin/users/${id}`, d),
  deactivateUser: (id) => api.patch(`/admin/users/${id}/deactivate`),
}
