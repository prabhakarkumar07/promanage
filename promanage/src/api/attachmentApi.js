import api from './axiosInstance'

export const attachmentApi = {
  upload: (issueId, formData) =>
    api.post(`/api/v1/issues/${issueId}/attachments`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  list:        (issueId) => api.get(`/api/v1/issues/${issueId}/attachments`),
  downloadUrl: (id)      => api.get(`/api/v1/attachments/${id}/download-url`),
  delete:      (id)      => api.delete(`/api/v1/attachments/${id}`),
}
