// ═══════════════════════════════════════════════════════════════════════════
// src/store/slices/authSlice.js
// ═══════════════════════════════════════════════════════════════════════════
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '@/api/axiosInstance'
import { authApi } from '@/api/authApi'
import tokenService from '@/services/tokenService'
import toast from 'react-hot-toast'

export const loginAsync = createAsyncThunk('auth/login', async (credentials, { rejectWithValue }) => {
  try {
    const { data } = await authApi.login(credentials)
    tokenService.set(data.accessToken)
    if (data.refreshToken) tokenService.setRefresh(data.refreshToken)
    return data
  } catch (err) {
    return rejectWithValue(err?.response?.data?.message || 'Login failed')
  }
})

export const registerAsync = createAsyncThunk('auth/register', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await authApi.register(payload)
    tokenService.set(data.accessToken)
    if (data.refreshToken) tokenService.setRefresh(data.refreshToken)
    return data
  } catch (err) {
    return rejectWithValue(err?.response?.data?.message || 'Registration failed')
  }
})

export const githubOAuthAsync = createAsyncThunk('auth/githubOAuth', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await authApi.githubLogin(payload)
    tokenService.set(data.accessToken)
    if (data.refreshToken) tokenService.setRefresh(data.refreshToken)
    return data
  } catch (err) {
    return rejectWithValue(err?.response?.data?.message || 'GitHub login failed')
  }
})

export const refreshTokenAsync = createAsyncThunk('auth/refresh', async (_, { rejectWithValue }) => {
  try {
    const { data } = await authApi.refresh()
    tokenService.set(data.accessToken)
    if (data.refreshToken) tokenService.setRefresh(data.refreshToken)
    return data
  } catch (err) {
    tokenService.clear()
    return rejectWithValue('Session expired')
  }
})

export const logoutAsync = createAsyncThunk('auth/logout', async () => {
  if (!tokenService.exists() && !tokenService.hasRefresh()) {
    tokenService.clear()
    delete api.defaults.headers.common['Authorization']
    return
  }

  try {
    await authApi.logoutAll()
  } catch (_) {
    // Ignore backend logout failures and clear client auth state anyway.
  }

  tokenService.clear()
  delete api.defaults.headers.common['Authorization']
})

export const restoreSession = createAsyncThunk('auth/restore', async (_, { dispatch }) => {
  if (!tokenService.exists() && !tokenService.hasRefresh()) {
    return null
  }

  try {
    const result = await dispatch(refreshTokenAsync()).unwrap()
    return result
  } catch {
    return null
  }
})

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user:         null,
    isAuth:       false,
    sessionReady: false,
    restoring:    false,
    loading:      false,
    error:        null,
  },
  reducers: {
    clearError: (state) => { state.error = null },
    forceLogout: (state) => {
      state.user   = null
      state.isAuth = false
      tokenService.clear()
    },
  },
  extraReducers: (builder) => {
    const pending  = (state) => { state.loading = true;  state.error = null }
    const rejected = (state, action) => { state.loading = false; state.error = action.payload }

    builder
      // login
      .addCase(loginAsync.pending,    pending)
      .addCase(loginAsync.rejected,   rejected)
      .addCase(loginAsync.fulfilled,  (state, { payload }) => {
        state.loading = false
        state.user    = payload.user
        state.isAuth  = true
        toast.success(`Welcome back, ${payload.user.username}!`)
      })
      // register
      .addCase(registerAsync.pending,    pending)
      .addCase(registerAsync.rejected,   rejected)
      .addCase(registerAsync.fulfilled,  (state, { payload }) => {
        state.loading = false
        state.user    = payload.user
        state.isAuth  = true
        toast.success('Account created!')
      })
      // github oauth
      .addCase(githubOAuthAsync.pending,    pending)
      .addCase(githubOAuthAsync.rejected,   rejected)
      .addCase(githubOAuthAsync.fulfilled,  (state, { payload }) => {
        state.loading = false
        state.user    = payload.user
        state.isAuth  = true
        toast.success(`Welcome, ${payload.user.username}!`)
      })
      // refresh
      .addCase(refreshTokenAsync.fulfilled, (state, { payload }) => {
        if (payload?.user) { state.user = payload.user; state.isAuth = true }
      })
      .addCase(refreshTokenAsync.rejected, (state) => {
        state.user = null; state.isAuth = false
      })
          // restore session
      .addCase(restoreSession.pending,   (state) => {
        state.restoring    = true
        state.sessionReady = false
      })
      .addCase(restoreSession.fulfilled, (state, { payload }) => {
        state.restoring    = false
        state.sessionReady = true
        if (payload?.user) { state.user = payload.user; state.isAuth = true }
      })
      .addCase(restoreSession.rejected,  (state) => {
        state.restoring    = false
        state.sessionReady = true
      })
      // logout
      .addCase(logoutAsync.fulfilled, (state) => {
        state.user = null; state.isAuth = false
        toast.success('Logged out')
      })
  },
})

export const { clearError, forceLogout } = authSlice.actions
export default authSlice.reducer
