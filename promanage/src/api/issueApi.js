import api from './axiosInstance'

export const issueApi = {

  // 📋 List issues by project (STRICT + SAFE)
  list: (params = {}) => {
    const cleanParams = Object.fromEntries(
      Object.entries({
        page: params.page ?? 0,
        size: params.size ?? 20,
        sort: params.sort ?? 'created',
        ...params,
      }).filter(([, value]) => value !== '' && value !== null && value !== undefined)
    )

    return api.get('/api/v1/issues', {
      params: cleanParams,
    });
  },

  myWork: (params = {}) => api.get('/api/v1/issues/me', {
    params: {
      openOnly: params.openOnly ?? true,
      page: params.page ?? 0,
      size: params.size ?? 20,
      sort: params.sort ?? 'dueDate',
      ...params,
    },
  }),

  // ➕ Create issue
  create: (data) => {
    if (!data?.projectId) {
      throw new Error("projectId is required in issue payload");
    }
    return api.post('/api/v1/issues', data);
  },

  // 🔍 Get by ID
  getById: (id) => {
    if (!id) throw new Error("Issue ID is required");
    return api.get(`/api/v1/issues/${id}`);
  },

  // 🔑 Get by key (PROJ-123)
  getByKey: (key) => {
    if (!key) throw new Error("Issue key is required");
    return api.get(`/api/v1/issues/key/${key}`);
  },

  // ✏️ Update
  update: (id, data) => {
    if (!id) throw new Error("Issue ID is required");
    return api.put(`/api/v1/issues/${id}`, data);
  },

  // 🔄 Transition workflow
  transition: (id, data) => {
    if (!id) throw new Error("Issue ID is required");
    if (!data?.statusId) {
      throw new Error("statusId is required");
    }
    return api.post(`/api/v1/issues/${id}/transitions`, data);
  },

  // 🗑️ Delete
  delete: (id) => {
    if (!id) throw new Error("Issue ID is required");
    return api.delete(`/api/v1/issues/${id}`);
  },

  // 🔎 Search (tenant-wide)
  search: (params = {}) => {
    if (!params.q) {
      throw new Error("Search query (q) is required");
    }

    return api.get('/api/v1/issues/search', {
      params: {
        q: params.q,
        page: params.page ?? 0,
        size: params.size ?? 20,
        ...params,
      },
    });
  },
};
