import { NavLink, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { logoutAsync } from '@/store/slices/authSlice'
import {
  HomeIcon, FolderIcon, UsersIcon,
  BuildingOfficeIcon, ArrowLeftOnRectangleIcon,
  XMarkIcon, Squares2X2Icon,
} from '@heroicons/react/24/outline'

const NAV = [
  { to: '/dashboard', icon: HomeIcon,           label: 'Dashboard' },
  { to: '/projects',  icon: FolderIcon,         label: 'Projects'  },
  { to: '/profile',   icon: UsersIcon,          label: 'Profile'   },
]

const ADMIN_NAV = [
  { to: '/admin/tenants', icon: BuildingOfficeIcon, label: 'Tenants' },
  { to: '/admin/users',   icon: UsersIcon,          label: 'Users'   },
]

export default function Sidebar({ onClose }) {
  const dispatch  = useDispatch()
  const navigate  = useNavigate()
  const user      = useSelector(s => s.auth.user)
  const isAdmin   = user?.roles?.some(r => ['ADMIN','SUPERADMIN'].includes(r.name))

  const handleLogout = async () => {
    await dispatch(logoutAsync())
    navigate('/login')
  }

  return (
    <aside className="w-64 h-full bg-surface-950 border-r border-white/6 flex flex-col">
      {/* Logo */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-white/6">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center shadow-glow">
            <Squares2X2Icon className="w-5 h-5 text-white" />
          </div>
          <span className="font-display font-700 text-white text-lg tracking-tight">ProManager</span>
        </div>
        <button onClick={onClose} className="md:hidden text-white/40 hover:text-white transition-colors">
          <XMarkIcon className="w-5 h-5" />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `nav-item ${isActive ? 'active' : ''}`
            }
          >
            <Icon className="w-4 h-4 flex-shrink-0" />
            {label}
          </NavLink>
        ))}

        {isAdmin && (
          <>
            <div className="pt-4 pb-1 px-3">
              <p className="text-xs font-semibold text-white/25 uppercase tracking-widest">Admin</p>
            </div>
            {ADMIN_NAV.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                {label}
              </NavLink>
            ))}
          </>
        )}
      </nav>

      {/* User footer */}
      <div className="p-3 border-t border-white/6">
        <div className="flex items-center gap-3 px-2 py-2 mb-1">
          <div className="w-8 h-8 rounded-full bg-brand-600/30 border border-brand-500/30 flex items-center justify-center flex-shrink-0">
            <span className="text-sm font-semibold text-brand-400">
              {user?.fullName?.[0] || user?.username?.[0] || '?'}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{user?.fullName || user?.username}</p>
            <p className="text-xs text-white/40 truncate">{user?.email}</p>
          </div>
        </div>
        <button onClick={handleLogout} className="nav-item w-full text-red-400 hover:text-red-300 hover:bg-red-500/10">
          <ArrowLeftOnRectangleIcon className="w-4 h-4" />
          Logout
        </button>
      </div>
    </aside>
  )
}
