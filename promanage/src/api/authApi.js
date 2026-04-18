// ─── src/api/authApi.js ──────────────────────────────────────────────────────
import api from './axiosInstance'
import tokenService from '@/services/tokenService'

const jsonConfig = { headers: { 'Content-Type': 'application/json' } }

export const authApi = {
  register:   (data)  => api.post('/api/v1/auth/register', data ?? {}, jsonConfig),
  login:      (data)  => api.post('/api/v1/auth/login', data ?? {}, jsonConfig),
  githubAuthorizeUrl: (params) => api.get('/api/v1/auth/oauth/github/authorize-url', { params }),
  githubLogin: (data) => api.post('/api/v1/auth/oauth/github', data ?? {}, jsonConfig),
  refresh:    ()      => {
    const refreshToken = tokenService.getRefresh()
    const payload = refreshToken ? { refreshToken } : {}
    return api.post('/api/v1/auth/refresh', payload, jsonConfig)
  },
  logout:     (data)  => api.post('/api/v1/auth/logout', data ?? {}, jsonConfig),
  logoutAll:  ()      => api.post('/api/v1/auth/logout-all', {}, { ...jsonConfig, skipGlobalError: true }),
}
