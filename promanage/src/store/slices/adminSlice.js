import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { adminApi } from '@/api/adminApi'
import toast from 'react-hot-toast'

export const fetchTenants = createAsyncThunk('admin/tenants', async (params, { rejectWithValue }) => {
  try { return (await adminApi.listTenants(params)).data }
  catch (e) { return rejectWithValue(e?.response?.data?.message) }
})

export const createTenant = createAsyncThunk('admin/create', async (data, { rejectWithValue }) => {
  try { return (await adminApi.createTenant(data)).data }
  catch (e) { return rejectWithValue(e?.response?.data?.message) }
})

export const deactivateTenant = createAsyncThunk('admin/deactivate', async (id, { rejectWithValue }) => {
  try { await adminApi.deactivateTenant(id); return id }
  catch (e) { return rejectWithValue(e?.response?.data?.message) }
})

export const updateUserRoles = createAsyncThunk('admin/roles', async ({ id, data }, { rejectWithValue }) => {
  try { return (await adminApi.updateUserRoles(id, data)).data }
  catch (e) { return rejectWithValue(e?.response?.data?.message) }
})

const adminSlice = createSlice({
  name: 'admin',
  initialState: {
    tenants:    [],
    pagination: {},
    loading:    false,
    error:      null,
  },
  reducers: {
    clearAdminError: (s) => { s.error = null },
  },
  extraReducers: b => {
    b
      .addCase(fetchTenants.pending,       s => { s.loading = true })
      .addCase(fetchTenants.fulfilled,     (s, { payload }) => {
        s.loading = false
        s.tenants = payload.content
        s.pagination = {
          page:          payload.page,
          size:          payload.size,
          totalElements: payload.totalElements,
          totalPages:    payload.totalPages,
        }
      })
      .addCase(fetchTenants.rejected,      (s, { payload }) => { s.loading = false; s.error = payload })
      .addCase(createTenant.fulfilled,     (s, { payload }) => {
        s.tenants.unshift(payload)
        toast.success('Tenant created')
      })
      .addCase(deactivateTenant.fulfilled, (s, { payload }) => {
        s.tenants = s.tenants.map(t => t.id === payload ? { ...t, active: false } : t)
        toast.success('Tenant deactivated')
      })
      .addCase(updateUserRoles.fulfilled,  () => {
        toast.success('Roles updated')
      })
  },
})

export const { clearAdminError } = adminSlice.actions
export default adminSlice.reducer
