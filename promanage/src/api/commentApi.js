import api from './axiosInstance'

export const commentApi = {
  list: (issueId, params = {}) => {
    if (!issueId) throw new Error('Issue ID is required')
    return api.get(`/api/v1/issues/${issueId}/comments`, {
      params: {
        page: params.page ?? 0,
        size: params.size ?? 20,
        ...params,
      },
    })
  },

  create: (issueId, data) => {
    if (!issueId) throw new Error('Issue ID is required')
    return api.post(`/api/v1/issues/${issueId}/comments`, data)
  },

  update: (commentId, data) => {
    if (!commentId) throw new Error('Comment ID is required')
    return api.put(`/api/v1/comments/${commentId}`, data)
  },

  delete: (commentId) => {
    if (!commentId) throw new Error('Comment ID is required')
    return api.delete(`/api/v1/comments/${commentId}`)
  },
}
