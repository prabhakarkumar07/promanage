import api from './axiosInstance'

export const adminApi = {
  listTenants:      (params)     => api.get('/api/v1/admin/tenants', { params }),
  createTenant:     (data)       => api.post('/api/v1/admin/tenants', data),
  deactivateTenant: (id)         => api.patch(`/api/v1/admin/tenants/${id}/deactivate`),
  updateUserRoles:  (id, data)   => api.patch(`/api/v1/admin/users/${id}/roles`, data),
}
