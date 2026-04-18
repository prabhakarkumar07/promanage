import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { projectApi } from '@/api/apis'
import toast from 'react-hot-toast'

export const fetchProjects = createAsyncThunk('project/fetchAll', async (params, { rejectWithValue }) => {
  try { return (await projectApi.list(params)).data }
  catch (err) { return rejectWithValue(err?.response?.data?.message) }
})

export const fetchProjectById = createAsyncThunk('project/fetchById', async (id, { rejectWithValue }) => {
  try { return (await projectApi.getById(id)).data }
  catch (err) { return rejectWithValue(err?.response?.data?.message) }
})

export const createProject = createAsyncThunk('project/create', async (data, { rejectWithValue }) => {
  try { return (await projectApi.create(data)).data }
  catch (err) { return rejectWithValue(err?.response?.data?.message) }
})

export const updateProject = createAsyncThunk('project/update', async ({ id, data }, { rejectWithValue }) => {
  try { return (await projectApi.update(id, data)).data }
  catch (err) { return rejectWithValue(err?.response?.data?.message) }
})

export const archiveProject = createAsyncThunk('project/archive', async (id, { rejectWithValue }) => {
  try { await projectApi.archive(id); return id }
  catch (err) { return rejectWithValue(err?.response?.data?.message) }
})

export const addMember = createAsyncThunk('project/addMember', async ({ id, data }, { rejectWithValue }) => {
  try { return (await projectApi.addMember(id, data)).data }
  catch (err) { return rejectWithValue(err?.response?.data?.message) }
})

export const removeMember = createAsyncThunk('project/removeMember', async ({ id, uid }, { rejectWithValue }) => {
  try { await projectApi.removeMember(id, uid); return uid }
  catch (err) { return rejectWithValue(err?.response?.data?.message) }
})

const projectSlice = createSlice({
  name: 'project',
  initialState: {
    projectList:     [],
    selectedProject: null,
    members:         [],
    pagination:      { page: 0, size: 20, totalElements: 0, totalPages: 0 },
    loading:         false,
    error:           null,
  },
  reducers: {
    clearSelectedProject: (state) => { state.selectedProject = null },
    clearError: (state) => { state.error = null },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProjects.pending,   (s) => { s.loading = true })
      .addCase(fetchProjects.fulfilled, (s, { payload }) => {
        s.loading     = false
        s.projectList = payload.content
        s.pagination  = { page: payload.page, size: payload.size, totalElements: payload.totalElements, totalPages: payload.totalPages }
      })
      .addCase(fetchProjects.rejected,  (s, { payload }) => { s.loading = false; s.error = payload })

      .addCase(fetchProjectById.pending,   (s) => { s.loading = true })
      .addCase(fetchProjectById.fulfilled, (s, { payload }) => {
        s.loading = false; s.selectedProject = payload
      })
      .addCase(fetchProjectById.rejected,  (s, { payload }) => { s.loading = false; s.error = payload })

      .addCase(createProject.fulfilled, (s, { payload }) => {
        s.projectList.unshift(payload)
        toast.success('Project created')
      })
      .addCase(updateProject.fulfilled, (s, { payload }) => {
        s.selectedProject = payload
        s.projectList = s.projectList.map(p => p.id === payload.id ? payload : p)
        toast.success('Project updated')
      })
      .addCase(archiveProject.fulfilled, (s, { payload }) => {
        s.projectList = s.projectList.filter(p => p.id !== payload)
        toast.success('Project archived')
      })
      .addCase(addMember.fulfilled, (s, { payload }) => {
        s.selectedProject?.members?.push(payload)
        toast.success('Member added')
      })
      .addCase(removeMember.fulfilled, (s, { payload }) => {
        if (s.selectedProject) {
          s.selectedProject.members = s.selectedProject.members?.filter(m => m.user.id !== payload)
        }
        toast.success('Member removed')
      })
  },
})

export const { clearSelectedProject, clearError } = projectSlice.actions
export default projectSlice.reducer
