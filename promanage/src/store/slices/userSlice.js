import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { userApi } from '@/api/userApi'

export const fetchMe = createAsyncThunk('user/me', async (_, { rejectWithValue }) => {
  try { return (await userApi.me()).data }
  catch (e) { return rejectWithValue(e?.response?.data?.message) }
})
export const fetchUserById = createAsyncThunk('user/byId', async (id, { rejectWithValue }) => {
  try { return (await userApi.getById(id)).data }
  catch (e) { return rejectWithValue(e?.response?.data?.message) }
})
export const fetchUsers = createAsyncThunk('user/list', async (params, { rejectWithValue }) => {
  try { return (await userApi.list(params)).data }
  catch (e) { return rejectWithValue(e?.response?.data?.message) }
})

const userSlice = createSlice({
  name: 'user',
  initialState: {
    profile:      null,
    users:        [],
    selectedUser: null,
    pagination:   {},
    loading:      false,
    error:        null,
  },
  reducers: {
    clearUserError: (s) => { s.error = null },
  },
  extraReducers: b => {
    b
      .addCase(fetchMe.pending,         s => { s.loading = true })
      .addCase(fetchMe.fulfilled,       (s, { payload }) => { s.loading = false; s.profile = payload })
      .addCase(fetchMe.rejected,        (s, { payload }) => { s.loading = false; s.error = payload })
      .addCase(fetchUserById.fulfilled, (s, { payload }) => { s.selectedUser = payload })
      .addCase(fetchUsers.pending,      s => { s.loading = true })
      .addCase(fetchUsers.fulfilled,    (s, { payload }) => {
        s.loading = false
        s.users = payload.content
        s.pagination = {
          page:          payload.page,
          size:          payload.size,
          totalElements: payload.totalElements,
          totalPages:    payload.totalPages,
        }
      })
      .addCase(fetchUsers.rejected,     (s, { payload }) => { s.loading = false; s.error = payload })
  },
})

export const { clearUserError } = userSlice.actions
export default userSlice.reducer
