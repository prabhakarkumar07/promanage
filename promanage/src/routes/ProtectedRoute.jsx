import { useSelector } from 'react-redux'
import { Navigate, Outlet, useLocation } from 'react-router-dom'

export function ProtectedRoute() {
  const { isAuth, sessionReady } = useSelector(s => s.auth)
  const location = useLocation()

  if (!sessionReady) {
    return (
      <div className="min-h-screen bg-surface-900 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-white/30 text-sm font-mono tracking-wide">Restoring session…</p>
        </div>
      </div>
    )
  }

  return isAuth
    ? <Outlet />
    : <Navigate to="/login" state={{ from: location }} replace />
}

export default ProtectedRoute
