import api from './axiosInstance'

export const watcherApi = {
  list: (issueId) => {
    if (!issueId) throw new Error('Issue ID is required')
    return api.get(`/api/v1/issues/${issueId}/watchers`)
  },

  watchMe: (issueId) => {
    if (!issueId) throw new Error('Issue ID is required')
    return api.post(`/api/v1/issues/${issueId}/watchers/me`)
  },

  unwatchMe: (issueId) => {
    if (!issueId) throw new Error('Issue ID is required')
    return api.delete(`/api/v1/issues/${issueId}/watchers/me`)
  },
}
