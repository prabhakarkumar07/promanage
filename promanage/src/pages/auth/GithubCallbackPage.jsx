import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { githubOAuthAsync } from '@/store/slices/authSlice'

const TENANT_KEY = 'githubOAuthTenant'
const STATE_KEY = 'githubOAuthState'
const REDIRECT_KEY = 'githubOAuthRedirectUri'

export default function GithubCallbackPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { error } = useSelector(s => s.auth)

  useEffect(() => {
    const code = params.get('code')
    const state = params.get('state')
    const expectedState = sessionStorage.getItem(STATE_KEY)
    const tenantSlug = sessionStorage.getItem(TENANT_KEY)
    const redirectUri = sessionStorage.getItem(REDIRECT_KEY) || `${window.location.origin}/oauth/github/callback`

    if (!code || !tenantSlug || (expectedState && state !== expectedState)) return

    dispatch(githubOAuthAsync({ code, tenantSlug, redirectUri })).then(result => {
      if (githubOAuthAsync.fulfilled.match(result)) {
        sessionStorage.removeItem(TENANT_KEY)
        sessionStorage.removeItem(STATE_KEY)
        sessionStorage.removeItem(REDIRECT_KEY)
        navigate('/dashboard', { replace: true })
      }
    })
  }, [dispatch, navigate, params])

  const stateMismatch = sessionStorage.getItem(STATE_KEY) && params.get('state') !== sessionStorage.getItem(STATE_KEY)
  const missingCode = !params.get('code')

  return (
    <div className="min-h-screen bg-surface-900 flex items-center justify-center p-6">
      <div className="card max-w-md w-full p-6 text-center">
        <div className="mx-auto mb-4 h-8 w-8 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
        <h1 className="font-display text-xl font-semibold text-white">Signing in with GitHub</h1>
        <p className="mt-2 text-sm text-white/40">
          {missingCode ? 'GitHub did not return an authorization code.' : stateMismatch ? 'OAuth state check failed.' : error || 'Finishing your secure sign in...'}
        </p>
        {(error || stateMismatch || missingCode) && (
          <Link to="/login" className="btn-secondary mt-5 inline-flex">Back to login</Link>
        )}
      </div>
    </div>
  )
}
