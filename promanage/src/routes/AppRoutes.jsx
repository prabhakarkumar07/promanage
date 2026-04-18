import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './ProtectedRoute'
import AdminRoute from './AdminRoute'
import AppLayout       from '@/components/layout/AppLayout'
import LoginPage       from '@/pages/auth/LoginPage'
import RegisterPage    from '@/pages/auth/RegisterPage'
import GithubCallbackPage from '@/pages/auth/GithubCallbackPage'
import DashboardPage   from '@/pages/dashboard/DashboardPage'
import ProjectListPage from '@/pages/projects/ProjectListPage'
import ProjectDetailPage from '@/pages/projects/ProjectDetailPage'
import IssueDetailPage from '@/pages/issues/IssueDetailPage'
import ProfilePage     from '@/pages/dashboard/ProfilePage'
import TenantsPage     from '@/pages/admin/TenantsPage'
import AdminUsersPage  from '@/pages/admin/AdminUsersPage'
import NotFoundPage    from '@/pages/NotFoundPage'

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login"    element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/oauth/github/callback" element={<GithubCallbackPage />} />

      {/* Protected — wrapped in AppLayout (sidebar + topbar) */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard"          element={<DashboardPage />} />
          <Route path="/projects"           element={<ProjectListPage />} />
          <Route path="/projects/:id"       element={<ProjectDetailPage />} />
          <Route path="/issues/:id"         element={<IssueDetailPage />} />
          <Route path="/profile"            element={<ProfilePage />} />

          {/* Admin only */}
          <Route element={<AdminRoute />}>
            <Route path="/admin/tenants" element={<TenantsPage />} />
            <Route path="/admin/users"   element={<AdminUsersPage />} />
          </Route>
        </Route>
      </Route>

      {/* Redirects */}
      <Route path="/"   element={<Navigate to="/dashboard" replace />} />
      <Route path="*"   element={<NotFoundPage />} />
    </Routes>
  )
}
