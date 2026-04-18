import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { issueApi } from '@/api/apis'
import toast from 'react-hot-toast'

export const fetchIssues      = createAsyncThunk('issue/fetchAll',    async (params, { rejectWithValue }) => {
  try { return (await issueApi.list(params)).data }
  catch (err) { return rejectWithValue(err?.response?.data?.message) }
})
export const fetchMyWork      = createAsyncThunk('issue/fetchMyWork', async (params, { rejectWithValue }) => {
  try { return (await issueApi.myWork(params)).data }
  catch (err) { return rejectWithValue(err?.response?.data?.message) }
})
export const fetchIssueById   = createAsyncThunk('issue/fetchById',   async (id, { rejectWithValue }) => {
  try { return (await issueApi.getById(id)).data }
  catch (err) { return rejectWithValue(err?.response?.data?.message) }
})
export const fetchIssueByKey  = createAsyncThunk('issue/fetchByKey',  async (key, { rejectWithValue }) => {
  try { return (await issueApi.getByKey(key)).data }
  catch (err) { return rejectWithValue(err?.response?.data?.message) }
})
export const createIssue      = createAsyncThunk('issue/create',      async (data, { rejectWithValue }) => {
  try { return (await issueApi.create(data)).data }
  catch (err) { return rejectWithValue(err?.response?.data?.message) }
})
export const updateIssue      = createAsyncThunk('issue/update',      async ({ id, data }, { rejectWithValue }) => {
  try { return (await issueApi.update(id, data)).data }
  catch (err) { return rejectWithValue(err?.response?.data?.message) }
})
export const transitionIssue  = createAsyncThunk('issue/transition',  async ({ id, data }, { rejectWithValue }) => {
  try { return (await issueApi.transition(id, data)).data }
  catch (err) { return rejectWithValue(err?.response?.data?.message) }
})
export const deleteIssue      = createAsyncThunk('issue/delete',      async (id, { rejectWithValue }) => {
  try { await issueApi.delete(id); return id }
  catch (err) { return rejectWithValue(err?.response?.data?.message) }
})
export const searchIssues     = createAsyncThunk('issue/search',      async (params, { rejectWithValue }) => {
  try { return (await issueApi.search(params)).data }
  catch (err) { return rejectWithValue(err?.response?.data?.message) }
})

const issueSlice = createSlice({
  name: 'issue',
  initialState: {
    issues:        [],
    myWork:        [],
    selectedIssue: null,
    searchResults: [],
    filters:       { type: '', priority: '', assigneeId: '', statusId: '' },
    pagination:    { page: 0, size: 20, totalElements: 0, totalPages: 0 },
    loading:       false,
    myWorkLoading: false,
    error:         null,
  },
  reducers: {
    setFilters:          (s, { payload }) => { s.filters = { ...s.filters, ...payload } },
    clearFilters:        (s) => { s.filters = { type: '', priority: '', assigneeId: '', statusId: '' } },
    clearSelectedIssue:  (s) => { s.selectedIssue = null },
    clearError:          (s) => { s.error = null },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchIssues.pending,   (s) => { s.loading = true })
      .addCase(fetchIssues.fulfilled, (s, { payload }) => {
        s.loading  = false
        s.issues   = payload.content
        s.pagination = { page: payload.page, size: payload.size, totalElements: payload.totalElements, totalPages: payload.totalPages }
      })
      .addCase(fetchIssues.rejected,  (s, { payload }) => { s.loading = false; s.error = payload })

      .addCase(fetchMyWork.pending,   (s) => { s.myWorkLoading = true })
      .addCase(fetchMyWork.fulfilled, (s, { payload }) => {
        s.myWorkLoading = false
        s.myWork = payload.content
      })
      .addCase(fetchMyWork.rejected,  (s, { payload }) => { s.myWorkLoading = false; s.error = payload })

      .addCase(fetchIssueById.pending,   (s) => { s.loading = true })
      .addCase(fetchIssueById.fulfilled, (s, { payload }) => { s.loading = false; s.selectedIssue = payload })
      .addCase(fetchIssueById.rejected,  (s, { payload }) => { s.loading = false; s.error = payload })

      .addCase(fetchIssueByKey.fulfilled, (s, { payload }) => { s.selectedIssue = payload })

      .addCase(createIssue.fulfilled, (s, { payload }) => {
        s.issues.unshift(payload)
        toast.success(`Issue ${payload.key} created`)
      })
      .addCase(updateIssue.fulfilled, (s, { payload }) => {
        s.selectedIssue = payload
        s.issues = s.issues.map(i => i.id === payload.id ? payload : i)
        toast.success('Issue updated')
      })
      .addCase(transitionIssue.fulfilled, (s, { payload }) => {
        s.selectedIssue = payload
        s.issues = s.issues.map(i => i.id === payload.id ? payload : i)
        toast.success(`Status → ${payload.status?.name}`)
      })
      .addCase(deleteIssue.fulfilled, (s, { payload }) => {
        s.issues = s.issues.filter(i => i.id !== payload)
        toast.success('Issue deleted')
      })
      .addCase(searchIssues.fulfilled, (s, { payload }) => {
        s.searchResults = payload.content
      })
  },
})

export const { setFilters, clearFilters, clearSelectedIssue, clearError } = issueSlice.actions
export default issueSlice.reducer
