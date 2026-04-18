import axios from 'axios'
import fs from 'fs'
import path from 'path'

const BASE_URL = process.env.API_BASE_URL || 'http://localhost:8080'
const credentials = {
  emailOrUsername: 'admin@acme.com',
  password: 'Admin1234!',
  tenantSlug: 'acme',
}

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 20000,
  headers: { 'Content-Type': 'application/json' },
})

const logResult = (label, result) => {
  const status = result?.status ? `${result.status}` : 'NO RESPONSE'
  console.log(`\n=== ${label} ===`)
  console.log(`status: ${status}`)
  if (result?.data) {
    console.log(JSON.stringify(result.data, null, 2))
  }
}

const run = async () => {
  console.log(`Testing backend at: ${BASE_URL}`)

  let authToken
  let me
  let users
  let project
  let issue
  let issueKey
  let comment
  let sprint
  let attachmentIds = []

  try {
    const loginResponse = await api.post('/api/v1/auth/login', credentials)
    logResult('Login', loginResponse)
    authToken = loginResponse.data?.accessToken
    if (!authToken) throw new Error('Login did not return accessToken')
    api.defaults.headers.common.Authorization = `Bearer ${authToken}`
  } catch (error) {
    console.error('Login failed:', error.response?.data || error.message)
    process.exit(1)
  }

  const safeCall = async (label, fn) => {
    try {
      const result = await fn()
      logResult(label, result)
      return result
    } catch (error) {
      console.error(`\n*** ${label} FAILED ***`)
      console.error(error.response?.status, error.response?.data || error.message)
    }
  }

  me = await safeCall('GET /api/v1/users/me', () => api.get('/api/v1/users/me'))
  await safeCall('GET /api/v1/auth/oauth/github/authorize-url', () => api.get('/api/v1/auth/oauth/github/authorize-url', {
    params: {
      tenantSlug: credentials.tenantSlug,
      redirectUri: 'http://localhost:5173/oauth/github/callback',
      state: 'endpoint-test',
    },
  }))
  users = await safeCall('GET /api/v1/users', () => api.get('/api/v1/users', { params: { page: 0, size: 10 } }))
  const projectList = await safeCall('GET /api/v1/projects', () => api.get('/api/v1/projects', { params: { page: 0, size: 10 } }))

  try {
    const projectPayload = {
      key: `ACME${Math.floor(Math.random() * 9000) + 1000}`,
      name: 'Test Endpoint Project',
      description: 'Project created by endpoint test script',
      visibility: 'PRIVATE',
    }
    const projectResponse = await api.post('/api/v1/projects', projectPayload)
    logResult('POST /api/v1/projects', projectResponse)
    project = projectResponse.data
  } catch (error) {
    console.error('Create project failed:', error.response?.data || error.message)
  }

  if (project?.id) {
    await safeCall('GET /api/v1/projects/{id}', () => api.get(`/api/v1/projects/${project.id}`))
    await safeCall('GET /api/v1/projects/{id}/statuses', () => api.get(`/api/v1/projects/${project.id}/statuses`))
    await safeCall('PUT /api/v1/projects/{id}', () => api.put(`/api/v1/projects/${project.id}`, { description: 'Updated by endpoint test script' }))
  }

  if (project?.id) {
    try {
      const issuePayload = {
        projectId: project.id,
        title: 'Test issue created by endpoint test script',
        type: 'TASK',
      }
      const issueResponse = await api.post('/api/v1/issues', issuePayload)
      logResult('POST /api/v1/issues', issueResponse)
      issue = issueResponse.data
      issueKey = issue?.key
    } catch (error) {
      console.error('Create issue failed:', error.response?.data || error.message)
    }
  }

  if (project?.id) {
    await safeCall('GET /api/v1/issues?projectId={projectId}', () => api.get('/api/v1/issues', { params: { projectId: project.id, page: 0, size: 10, sort: 'created' } }))
  }

  if (issue?.id) {
    await safeCall('GET /api/v1/issues/{id}', () => api.get(`/api/v1/issues/${issue.id}`))
    await safeCall('GET /api/v1/issues/{id}/watchers', () => api.get(`/api/v1/issues/${issue.id}/watchers`))
    await safeCall('POST /api/v1/issues/{id}/watchers/me', () => api.post(`/api/v1/issues/${issue.id}/watchers/me`))
    if (issueKey) {
      await safeCall('GET /api/v1/issues/key/{key}', () => api.get(`/api/v1/issues/key/${encodeURIComponent(issueKey)}`))
    }
    await safeCall('PUT /api/v1/issues/{id}', () => api.put(`/api/v1/issues/${issue.id}`, { title: 'Test issue updated by endpoint test script' }))
    await safeCall('GET /api/v1/issues/search', () => api.get('/api/v1/issues/search', { params: { q: 'Test endpoint', page: 0, size: 5 } }))
    const commentResponse = await safeCall('POST /api/v1/issues/{id}/comments', () => api.post(`/api/v1/issues/${issue.id}/comments`, { body: 'Test comment from endpoint script' }))
    comment = commentResponse?.data
    await safeCall('GET /api/v1/issues/{id}/comments', () => api.get(`/api/v1/issues/${issue.id}/comments`, { params: { page: 0, size: 10 } }))
    if (comment?.id) {
      await safeCall('POST /api/v1/issues/{id}/comments reply', () => api.post(`/api/v1/issues/${issue.id}/comments`, { body: 'Test threaded reply', parentId: comment.id }))
      await safeCall('PUT /api/v1/comments/{id}', () => api.put(`/api/v1/comments/${comment.id}`, { body: 'Updated test comment from endpoint script' }))
    }
    if (issue.status?.id) {
      await safeCall('POST /api/v1/issues/{id}/transitions', () => api.post(`/api/v1/issues/${issue.id}/transitions`, { statusId: issue.status.id, comment: 'Testing issue transition endpoint' }))
    }
    await safeCall('GET /api/v1/issues/${issue.id}/attachments', () => api.get(`/api/v1/issues/${issue.id}/attachments`))
  }

  if (project?.id && issue?.id) {
    await safeCall('GET /api/v1/projects/{id}/backlog', () => api.get(`/api/v1/projects/${project.id}/backlog`, { params: { page: 0, size: 10 } }))
    const sprintResponse = await safeCall('POST /api/v1/projects/{id}/sprints', () => api.post(`/api/v1/projects/${project.id}/sprints`, {
      name: 'Endpoint Test Sprint',
      goal: 'Exercise sprint endpoints',
    }))
    sprint = sprintResponse?.data
    await safeCall('GET /api/v1/projects/{id}/sprints', () => api.get(`/api/v1/projects/${project.id}/sprints`, { params: { page: 0, size: 10 } }))
    if (sprint?.id) {
      await safeCall('POST /api/v1/sprints/{id}/issues/{issueId}', () => api.post(`/api/v1/sprints/${sprint.id}/issues/${issue.id}`))
      await safeCall('GET /api/v1/sprints/{id}/issues', () => api.get(`/api/v1/sprints/${sprint.id}/issues`))
      await safeCall('POST /api/v1/sprints/{id}/start', () => api.post(`/api/v1/sprints/${sprint.id}/start`))
      await safeCall('POST /api/v1/sprints/{id}/complete', () => api.post(`/api/v1/sprints/${sprint.id}/complete`))
    }
  }

  await safeCall('GET /api/v1/notifications', () => api.get('/api/v1/notifications', { params: { page: 0, size: 10 } }))
  await safeCall('GET /api/v1/notifications/unread-count', () => api.get('/api/v1/notifications/unread-count'))
  await safeCall('POST /api/v1/notifications/mark-read', () => api.post('/api/v1/notifications/mark-read'))
  await safeCall('GET /api/v1/admin/tenants', () => api.get('/api/v1/admin/tenants', { params: { page: 0, size: 10 } }))

  if (users?.data?.content && me?.data) {
    const selfId = me.data.id
    const otherUser = users.data.content.find((u) => u.id !== selfId)
    if (project?.id && otherUser) {
      await safeCall('POST /api/v1/projects/{id}/members', () => api.post(`/api/v1/projects/${project.id}/members`, { userId: otherUser.id, role: 'MEMBER' }))
      await safeCall('DELETE /api/v1/projects/{id}/members/{userId}', () => api.delete(`/api/v1/projects/${project.id}/members/${otherUser.id}`))
    }
  }

  if (issue?.id) {
    if (comment?.id) {
      await safeCall('DELETE /api/v1/comments/{id}', () => api.delete(`/api/v1/comments/${comment.id}`))
    }
    await safeCall('DELETE /api/v1/issues/{id}/watchers/me', () => api.delete(`/api/v1/issues/${issue.id}/watchers/me`))
    await safeCall('DELETE /api/v1/issues/{id}', () => api.delete(`/api/v1/issues/${issue.id}`))
  }

  if (project?.id) {
    await safeCall('DELETE /api/v1/projects/{id}', () => api.delete(`/api/v1/projects/${project.id}`))
  }

  console.log('\n--- Summary ---')
  console.log('Completed safe endpoint tests.\nSkipped endpoints that need file upload or destructive admin actions:')
  console.log('- POST /api/v1/issues/{issueId}/attachments')
  console.log('- GET /api/v1/attachments/{id}/download-url')
  console.log('- DELETE /api/v1/attachments/{id}')
  console.log('- POST /api/v1/admin/tenants')
  console.log('- PATCH /api/v1/admin/tenants/{id}/deactivate')
  console.log('- PATCH /api/v1/admin/users/{id}/roles')
}

run().catch((error) => {
  console.error('Fatal script error:', error)
  process.exit(1)
})
