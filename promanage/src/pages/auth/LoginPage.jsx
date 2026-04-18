import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, Link } from 'react-router-dom'
import { loginAsync, clearError } from '@/store/slices/authSlice'
import { authApi } from '@/api/authApi'
import { FormField } from '@/components/common/index'
import { EyeIcon, EyeSlashIcon, Squares2X2Icon } from '@heroicons/react/24/outline'

export default function LoginPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { loading, error } = useSelector(s => s.auth)

  const [form, setForm] = useState({ tenantSlug: '', emailOrUsername: '', password: '' })
  const [showPw, setShowPw] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})
  const [oauthError, setOauthError] = useState('')

  const set = (k, v) => {
    setForm(f => ({ ...f, [k]: v }))
    if (fieldErrors[k]) setFieldErrors(e => ({ ...e, [k]: '' }))
    if (error) dispatch(clearError())
    if (oauthError) setOauthError('')
  }

  const validate = () => {
    const errs = {}
    if (!form.tenantSlug.trim())       errs.tenantSlug       = 'Workspace is required'
    if (!form.emailOrUsername.trim())   errs.emailOrUsername   = 'Email or username is required'
    if (!form.password)                 errs.password          = 'Password is required'
    setFieldErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    const result = await dispatch(loginAsync(form))
    if (loginAsync.fulfilled.match(result)) navigate('/dashboard')
  }

  const handleGithub = async () => {
    if (!form.tenantSlug.trim()) {
      setFieldErrors(e => ({ ...e, tenantSlug: 'Workspace is required for GitHub login' }))
      return
    }
    const redirectUri = `${window.location.origin}/oauth/github/callback`
    const state = crypto.randomUUID()
    sessionStorage.setItem('githubOAuthTenant', form.tenantSlug.trim().toLowerCase())
    sessionStorage.setItem('githubOAuthState', state)
    sessionStorage.setItem('githubOAuthRedirectUri', redirectUri)

    try {
      const { data } = await authApi.githubAuthorizeUrl({
        tenantSlug: form.tenantSlug.trim().toLowerCase(),
        redirectUri,
        state,
      })
      if (!data.configured || !data.url) {
        setOauthError('GitHub login is not configured on the server.')
        return
      }
      window.location.assign(data.url)
    } catch (err) {
      setOauthError(err?.response?.data?.message || 'Unable to start GitHub login')
    }
  }

  return (
    <div className="min-h-screen bg-surface-900 flex">
      {/* Left panel — branding */}
      <div className="hidden lg:flex flex-col justify-between w-[45%] bg-surface-950 border-r border-white/6 p-12">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center shadow-glow">
            <Squares2X2Icon className="w-5 h-5 text-white" />
          </div>
          <span className="font-display font-700 text-white text-xl">ProManager</span>
        </div>

        <div className="space-y-6">
          <div className="space-y-3">
            {['Plan sprints in minutes', 'Track bugs in real-time', 'Ship faster, together'].map((t, i) => (
              <div key={i} className="flex items-center gap-3 text-white/50 text-sm">
                <div className="w-1.5 h-1.5 rounded-full bg-brand-500" />
                {t}
              </div>
            ))}
          </div>
          <blockquote className="text-white/25 text-sm italic leading-relaxed">
            The best teams ship with clarity, not chaos.
          </blockquote>
        </div>

        <div className="text-white/20 text-xs">© 2025 ProManager</div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md animate-slide-up">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center shadow-glow">
              <Squares2X2Icon className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-700 text-white text-lg">ProManager</span>
          </div>

          <div className="mb-8">
            <h1 className="font-display text-3xl font-700 text-white mb-2">Welcome back</h1>
            <p className="text-white/40 text-sm">Sign in to your workspace</p>
          </div>

          {(error || oauthError) && (
            <div className="mb-5 p-3.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              {error || oauthError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <FormField label="Workspace" error={fieldErrors.tenantSlug} required>
              <input
                type="text"
                placeholder="your-workspace"
                value={form.tenantSlug}
                onChange={e => set('tenantSlug', e.target.value)}
                className={`input ${fieldErrors.tenantSlug ? 'border-red-500/50 focus:ring-red-500/30' : ''}`}
                autoComplete="organization"
              />
            </FormField>

            <FormField label="Email or Username" error={fieldErrors.emailOrUsername} required>
              <input
                type="text"
                placeholder="you@company.com"
                value={form.emailOrUsername}
                onChange={e => set('emailOrUsername', e.target.value)}
                className={`input ${fieldErrors.emailOrUsername ? 'border-red-500/50 focus:ring-red-500/30' : ''}`}
                autoComplete="username"
              />
            </FormField>

            <FormField label="Password" error={fieldErrors.password} required>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={e => set('password', e.target.value)}
                  className={`input pr-10 ${fieldErrors.password ? 'border-red-500/50 focus:ring-red-500/30' : ''}`}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors"
                >
                  {showPw ? <EyeSlashIcon className="w-4 h-4" /> : <EyeIcon className="w-4 h-4" />}
                </button>
              </div>
            </FormField>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full h-10 mt-2 justify-center"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in…
                </>
              ) : 'Sign in'}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-white/8" />
            <span className="text-xs uppercase tracking-wider text-white/25">or</span>
            <div className="h-px flex-1 bg-white/8" />
          </div>

          <button type="button" onClick={handleGithub} className="btn-secondary w-full h-10 justify-center">
            Continue with GitHub
          </button>

          <p className="text-center text-sm text-white/30 mt-6">
            No account?{' '}
            <Link to="/register" className="text-brand-400 hover:text-brand-300 transition-colors">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
