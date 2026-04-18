import axios from 'axios'
import tokenService from '@/services/tokenService'
import { handleApiError } from '@/services/apiErrorHandler'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'

const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,   // send httpOnly cookie (refresh token)
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

const storedAccessToken = tokenService.get()
if (storedAccessToken) {
  api.defaults.headers.common['Authorization'] = `Bearer ${storedAccessToken}`
}

// ── Request interceptor — attach access token ────────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = tokenService.get()
    if (token) config.headers['Authorization'] = `Bearer ${token}`
    return config
  },
  (error) => Promise.reject(error)
)

// ── Response interceptor — handle 401, refresh token ────────────────────────
let isRefreshing = false
let failedQueue  = []

const processQueue = (error, token = null) => {
  failedQueue.forEach(({ resolve, reject }) =>
    error ? reject(error) : resolve(token)
  )
  failedQueue = []
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    // 401 + not already retried + not the refresh endpoint itself
    if (
      error?.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/auth/refresh')
    ) {
      if (isRefreshing) {
        // Queue requests while refresh is in progress
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        })
          .then((token) => {
            originalRequest.headers['Authorization'] = `Bearer ${token}`
            return api(originalRequest)
          })
          .catch((err) => Promise.reject(err))
      }

      originalRequest._retry = true
      isRefreshing = true

      try {
        const refreshToken = tokenService.getRefresh()
        const refreshPayload = refreshToken ? { refreshToken } : {}
        const { data } = await api.post('/api/v1/auth/refresh', refreshPayload)
        const newToken = data.accessToken
        tokenService.set(newToken)
        if (data.refreshToken) tokenService.setRefresh(data.refreshToken)
        api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`
        processQueue(null, newToken)
        originalRequest.headers['Authorization'] = `Bearer ${newToken}`
        return api(originalRequest)
      } catch (refreshError) {
        processQueue(refreshError, null)
        tokenService.clear()
        delete api.defaults.headers.common['Authorization']
        window.dispatchEvent(new CustomEvent('auth:logout'))
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }

    if (originalRequest?.skipGlobalError) {
      return Promise.reject(error)
    }

    handleApiError(error)
    return Promise.reject(error)
  }
)

export default api
