import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, Link } from 'react-router-dom'
import { registerAsync, clearError } from '@/store/slices/authSlice'
import { FormField } from '@/components/common/index'
import { EyeIcon, EyeSlashIcon, Squares2X2Icon } from '@heroicons/react/24/outline'

const INITIAL = { tenantSlug: '', email: '', username: '', password: '', fullName: '' }

export default function RegisterPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { loading, error } = useSelector(s => s.auth)
  const [form, setForm]       = useState(INITIAL)
  const [showPw, setShowPw]   = useState(false)
  const [fieldErrors, setFE]  = useState({})

  const set = (k, v) => {
    setForm(f => ({ ...f, [k]: v }))
    if (fieldErrors[k]) setFE(e => ({ ...e, [k]: '' }))
    if (error) dispatch(clearError())
  }

  const validate = () => {
    const errs = {}
    if (!form.tenantSlug.trim())           errs.tenantSlug = 'Workspace slug required'
    if (!form.email.includes('@'))          errs.email      = 'Valid email required'
    if (form.username.length < 3)           errs.username   = 'Min 3 characters'
    if (form.password.length < 8)           errs.password   = 'Min 8 characters'
    setFE(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    const result = await dispatch(registerAsync(form))
    if (registerAsync.fulfilled.match(result)) navigate('/dashboard')
  }

  return (
    <div className="min-h-screen bg-surface-900 flex items-center justify-center p-6">
      <div className="w-full max-w-md animate-slide-up">
        <div className="flex items-center gap-2 mb-8">
          <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center shadow-glow">
            <Squares2X2Icon className="w-5 h-5 text-white" />
          </div>
          <span className="font-display font-700 text-white text-lg">ProManager</span>
        </div>

        <div className="mb-8">
          <h1 className="font-display text-3xl font-700 text-white mb-2">Create account</h1>
          <p className="text-white/40 text-sm">Create a workspace or join an existing one</p>
        </div>

        {error && (
          <div className="mb-5 p-3.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Workspace slug" error={fieldErrors.tenantSlug} required>
            <input type="text" placeholder="acme-corp" value={form.tenantSlug}
              onChange={e => set('tenantSlug', e.target.value)}
              className={`input ${fieldErrors.tenantSlug ? 'border-red-500/50' : ''}`} />
          </FormField>

          <FormField label="Full name" error={fieldErrors.fullName}>
            <input type="text" placeholder="Jane Smith" value={form.fullName}
              onChange={e => set('fullName', e.target.value)} className="input" />
          </FormField>

          <div className="grid grid-cols-2 gap-3">
            <FormField label="Username" error={fieldErrors.username} required>
              <input type="text" placeholder="janesmith" value={form.username}
                onChange={e => set('username', e.target.value)}
                className={`input ${fieldErrors.username ? 'border-red-500/50' : ''}`} />
            </FormField>
            <FormField label="Email" error={fieldErrors.email} required>
              <input type="email" placeholder="jane@acme.com" value={form.email}
                onChange={e => set('email', e.target.value)}
                className={`input ${fieldErrors.email ? 'border-red-500/50' : ''}`} />
            </FormField>
          </div>

          <FormField label="Password" error={fieldErrors.password} required>
            <div className="relative">
              <input type={showPw ? 'text' : 'password'} placeholder="Min 8 characters"
                value={form.password} onChange={e => set('password', e.target.value)}
                className={`input pr-10 ${fieldErrors.password ? 'border-red-500/50' : ''}`} />
              <button type="button" onClick={() => setShowPw(v => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60">
                {showPw ? <EyeSlashIcon className="w-4 h-4" /> : <EyeIcon className="w-4 h-4" />}
              </button>
            </div>
          </FormField>

          <button type="submit" disabled={loading}
            className="btn-primary w-full h-10 mt-2 justify-center">
            {loading ? (
              <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Creating…</>
            ) : 'Create account'}
          </button>
        </form>

        <p className="text-center text-sm text-white/30 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-brand-400 hover:text-brand-300 transition-colors">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
