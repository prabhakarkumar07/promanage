import api from './axiosInstance'

export const notificationApi = {
  list:        (params) => api.get('/api/v1/notifications', { params }),
  markRead:    ()       => api.post('/api/v1/notifications/mark-read'),
  unreadCount: ()       => api.get('/api/v1/notifications/unread-count'),
}
