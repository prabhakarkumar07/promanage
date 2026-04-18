import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { notificationApi } from '@/api/notificationApi'

export const fetchNotifications = createAsyncThunk('notification/list', async (params, { rejectWithValue }) => {
  try { return (await notificationApi.list(params)).data }
  catch (e) { return rejectWithValue(e?.response?.data?.message) }
})

export const fetchUnreadCount = createAsyncThunk('notification/unread', async (_, { rejectWithValue }) => {
  try { return (await notificationApi.unreadCount()).data }
  catch (e) { return rejectWithValue(e?.response?.data?.message) }
})

export const markAllRead = createAsyncThunk('notification/markRead', async (_, { rejectWithValue }) => {
  try { await notificationApi.markRead() }
  catch (e) { return rejectWithValue(e?.response?.data?.message) }
})

const notificationSlice = createSlice({
  name: 'notification',
  initialState: {
    notifications: [],
    unreadCount:   0,
    pagination:    {},
    loading:       false,
  },
  reducers: {},
  extraReducers: b => {
    b
      .addCase(fetchNotifications.pending,   s => { s.loading = true })
      .addCase(fetchNotifications.fulfilled, (s, { payload }) => {
        s.loading = false
        s.notifications = payload.content
        s.pagination = { page: payload.page, totalElements: payload.totalElements }
      })
      .addCase(fetchNotifications.rejected,  s => { s.loading = false })
      .addCase(fetchUnreadCount.fulfilled,   (s, { payload }) => { s.unreadCount = payload })
      .addCase(markAllRead.fulfilled,        s => {
        s.unreadCount = 0
        s.notifications = s.notifications.map(n => ({ ...n, read: true }))
      })
  },
})

export default notificationSlice.reducer
