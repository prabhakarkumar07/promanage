import { configureStore } from '@reduxjs/toolkit'
import authReducer         from './slices/authSlice'
import projectReducer      from './slices/projectSlice'
import issueReducer        from './slices/issueSlice'
import userReducer         from './slices/userSlice'
import notificationReducer from './slices/notificationSlice'
import adminReducer        from './slices/adminSlice'

// Re-export thunks from individual slices so callers can import from one place
export * from './slices/userSlice'
export * from './slices/notificationSlice'
export * from './slices/adminSlice'
export * from './slices/authSlice'
export {
  fetchProjects,
  fetchProjectById,
  createProject,
  updateProject,
  archiveProject,
  addMember,
  removeMember,
  clearSelectedProject,
} from './slices/projectSlice'
export {
  fetchIssues,
  fetchIssueById,
  fetchIssueByKey,
  createIssue,
  updateIssue,
  transitionIssue,
  deleteIssue,
  searchIssues,
  setFilters,
  clearFilters,
  clearSelectedIssue,
} from './slices/issueSlice'

const store = configureStore({
  reducer: {
    auth:         authReducer,
    project:      projectReducer,
    issue:        issueReducer,
    user:         userReducer,
    notification: notificationReducer,
    admin:        adminReducer,
  },
  middleware: gDM => gDM({ serializableCheck: false }),
  devTools: import.meta.env.DEV,
})

export default store
