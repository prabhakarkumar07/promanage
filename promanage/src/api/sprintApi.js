import api from './axiosInstance'

export const sprintApi = {
  list: (projectId, params = {}) => api.get(`/api/v1/projects/${projectId}/sprints`, {
    params: { page: params.page ?? 0, size: params.size ?? 20, ...params },
  }),
  backlog: (projectId, params = {}) => api.get(`/api/v1/projects/${projectId}/backlog`, {
    params: { page: params.page ?? 0, size: params.size ?? 50, ...params },
  }),
  create: (projectId, data) => api.post(`/api/v1/projects/${projectId}/sprints`, data),
  issues: (sprintId) => api.get(`/api/v1/sprints/${sprintId}/issues`),
  start: (sprintId) => api.post(`/api/v1/sprints/${sprintId}/start`),
  complete: (sprintId) => api.post(`/api/v1/sprints/${sprintId}/complete`),
  addIssue: (sprintId, issueId) => api.post(`/api/v1/sprints/${sprintId}/issues/${issueId}`),
  removeIssue: (sprintId, issueId) => api.delete(`/api/v1/sprints/${sprintId}/issues/${issueId}`),
}
