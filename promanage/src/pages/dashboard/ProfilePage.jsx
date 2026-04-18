// src/pages/dashboard/ProfilePage.jsx
import { useSelector } from 'react-redux'
import { Avatar } from '@/components/common/index'
import { formatDate } from '@/hooks/useFormatters'

export default function ProfilePage() {
  const { user } = useSelector(s => s.auth)

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <h1 className="font-display text-2xl font-700 text-white">My Profile</h1>

      <div className="card p-6">
        <div className="flex items-center gap-5 mb-6">
          <Avatar user={user} size="lg" />
          <div>
            <h2 className="font-display text-xl font-semibold text-white">{user?.fullName || user?.username}</h2>
            <p className="text-white/40 text-sm">@{user?.username}</p>
            <p className="text-white/30 text-sm mt-0.5">{user?.email}</p>
          </div>
        </div>

        <div className="divider mb-6" />

        <div className="grid grid-cols-2 gap-5">
          {[
            { label: 'Timezone',       value: user?.timezone },
            { label: 'Locale',         value: user?.locale },
            { label: 'Email Verified', value: user?.emailVerified ? '✓ Verified' : '✗ Unverified' },
            { label: 'Account Status', value: user?.active ? 'Active' : 'Inactive' },
            { label: 'Member Since',   value: formatDate(user?.createdAt) },
            { label: 'Last Login',     value: user?.lastLoginAt ? formatDate(user.lastLoginAt) : 'N/A' },
          ].map(({ label, value }) => (
            <div key={label}>
              <p className="text-xs text-white/25 uppercase tracking-wider mb-1">{label}</p>
              <p className="text-white/70 text-sm">{value || '—'}</p>
            </div>
          ))}
        </div>

        <div className="divider my-6" />

        <div>
          <p className="text-xs text-white/25 uppercase tracking-wider mb-3">Roles & Permissions</p>
          <div className="flex flex-wrap gap-2">
            {user?.roles?.length > 0 ? user.roles.map(r => (
              <div key={r.id} className="card px-3 py-2">
                <p className="text-xs font-semibold text-brand-400">{r.name}</p>
                {r.permissions?.length > 0 && (
                  <p className="text-[10px] text-white/25 mt-0.5">{r.permissions.length} permissions</p>
                )}
              </div>
            )) : (
              <span className="text-white/25 text-sm">No roles assigned</span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
