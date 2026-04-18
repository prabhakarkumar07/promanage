import api from './axiosInstance'

export const projectApi = {

  // 📋 List projects (with optional filters)
  list: (params = {}) =>
    api.get('/api/v1/projects', { params }),

  // ➕ Create project
  create: (data) =>
    api.post('/api/v1/projects', data),

  // 🔍 Get project by ID (safe)
  getById: (id) => {
    if (!id) {
      throw new Error("Project ID is required");
    }
    return api.get(`/api/v1/projects/${id}`);
  },

  // ✏️ Update project
  statuses: (id) => {
    if (!id) {
      throw new Error("Project ID is required");
    }
    return api.get(`/api/v1/projects/${id}/statuses`);
  },

  update: (id, data) => {
    if (!id) {
      throw new Error("Project ID is required");
    }
    return api.put(`/api/v1/projects/${id}`, data);
  },

  // 🗑️ Archive project
  archive: (id) => {
    if (!id) {
      throw new Error("Project ID is required");
    }
    return api.delete(`/api/v1/projects/${id}`);
  },

  // 👥 Add member
  addMember: (id, data) => {
    if (!id) {
      throw new Error("Project ID is required");
    }
    return api.post(`/api/v1/projects/${id}/members`, data);
  },

  // ❌ Remove member
  removeMember: (id, userId) => {
    if (!id || !userId) {
      throw new Error("Project ID and User ID are required");
    }
    return api.delete(`/api/v1/projects/${id}/members/${userId}`);
  },
};
