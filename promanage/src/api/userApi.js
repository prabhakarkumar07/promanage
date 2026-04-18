import api from './axiosInstance'

export const userApi = {
  me:      ()       => api.get('/api/v1/users/me'),
  getById: (id)     => api.get(`/api/v1/users/${id}`),
  list:    (params) => api.get('/api/v1/users', { params }),
}
