// src/services/tokenService.js

const ACCESS_KEY = 'accessToken'
const REFRESH_KEY = 'refreshToken'

const tokenService = {
  get: () => localStorage.getItem(ACCESS_KEY),
  getRefresh: () => localStorage.getItem(REFRESH_KEY),

  set: (token) => {
    if (token) localStorage.setItem(ACCESS_KEY, token)
  },

  setRefresh: (token) => {
    if (token) localStorage.setItem(REFRESH_KEY, token)
  },

  clear: () => {
    localStorage.removeItem(ACCESS_KEY)
    localStorage.removeItem(REFRESH_KEY)
  },

  exists: () => !!localStorage.getItem(ACCESS_KEY),
  hasRefresh: () => !!localStorage.getItem(REFRESH_KEY),
}

export default tokenService