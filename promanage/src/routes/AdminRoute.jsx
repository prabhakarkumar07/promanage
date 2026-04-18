import { useSelector } from 'react-redux'
import { Navigate, Outlet } from 'react-router-dom'

export default function AdminRoute() {
  const user = useSelector(s => s.auth.user)
  const isAdmin = user?.roles?.some(r => r.name === 'ADMIN' || r.name === 'SUPERADMIN')
  return isAdmin ? <Outlet /> : <Navigate to="/dashboard" replace />
}
