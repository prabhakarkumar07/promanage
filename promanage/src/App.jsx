import { useEffect } from 'react'
import { BrowserRouter } from 'react-router-dom'
import { Provider, useDispatch, useSelector } from 'react-redux'
import { Toaster } from 'react-hot-toast'
import store from '@/store/store'
import { restoreSession, forceLogout } from '@/store/slices/authSlice'
import AppRoutes from '@/routes/AppRoutes'

function AppInit() {
  const dispatch = useDispatch()
  const { restoring } = useSelector(s => s.auth)

  useEffect(() => {
    // Restore session on app load (calls /auth/refresh via httpOnly cookie)
    dispatch(restoreSession())

    // Listen for token refresh failures from axios interceptor
    const handler = () => dispatch(forceLogout())
    window.addEventListener('auth:logout', handler)
    return () => window.removeEventListener('auth:logout', handler)
  }, [dispatch])

  if (restoring) {
    return (
      <div className="min-h-screen bg-surface-900 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-white/30 text-sm font-mono tracking-wide">Restoring session…</p>
        </div>
      </div>
    )
  }

  return <AppRoutes />
}

export default function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <AppInit />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1a1d2e',
              color: '#fff',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '10px',
              fontSize: '14px',
              padding: '12px 16px',
            },
            success: { iconTheme: { primary: '#22c55e', secondary: '#1a1d2e' } },
            error:   { iconTheme: { primary: '#ef4444', secondary: '#1a1d2e' } },
          }}
        />
      </BrowserRouter>
    </Provider>
  )
}
