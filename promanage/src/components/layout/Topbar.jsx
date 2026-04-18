import { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { Bars3Icon, BellIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline'
import { fetchUnreadCount, markAllRead, fetchNotifications } from '@/store/store'
import { formatRelativeTime } from '@/hooks/useFormatters'

export default function Topbar({ onMenuClick }) {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { unreadCount, notifications } = useSelector(s => s.notification)
  const [notifOpen, setNotifOpen] = useState(false)
  const [search, setSearch]       = useState('')
  const notifRef = useRef(null)

  useEffect(() => {
    dispatch(fetchUnreadCount())
    const id = setInterval(() => dispatch(fetchUnreadCount()), 30000)
    return () => clearInterval(id)
  }, [dispatch])

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const openNotifs = () => {
    setNotifOpen(v => !v)
    if (!notifOpen) dispatch(fetchNotifications({ page: 0, size: 10 }))
  }

  const handleMarkRead = () => dispatch(markAllRead())

  const handleSearch = (e) => {
    e.preventDefault()
    if (search.trim()) navigate(`/projects?search=${encodeURIComponent(search)}`)
  }

  return (
    <header className="h-14 bg-surface-950/80 backdrop-blur-md border-b border-white/6 flex items-center gap-4 px-6 flex-shrink-0 z-10">
      {/* Menu toggle */}
      <button onClick={onMenuClick} className="text-white/50 hover:text-white transition-colors">
        <Bars3Icon className="w-5 h-5" />
      </button>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex-1 max-w-md">
        <div className="relative">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
          <input
            type="text"
            placeholder="Search projects…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input pl-9 h-8 text-xs bg-white/5 border-white/8"
          />
        </div>
      </form>

      <div className="flex-1" />

      {/* Notifications */}
      <div className="relative" ref={notifRef}>
        <button
          onClick={openNotifs}
          className="relative p-2 text-white/50 hover:text-white transition-colors rounded-lg hover:bg-white/5"
        >
          <BellIcon className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 bg-brand-500 rounded-full text-[10px] font-bold text-white flex items-center justify-center shadow-glow">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>

        {notifOpen && (
          <div className="absolute right-0 top-full mt-2 w-80 card shadow-xl animate-slide-up z-50">
            <div className="flex items-center justify-between p-4 border-b border-white/6">
              <h3 className="font-semibold text-sm text-white">Notifications</h3>
              {unreadCount > 0 && (
                <button onClick={handleMarkRead} className="text-xs text-brand-400 hover:text-brand-300">
                  Mark all read
                </button>
              )}
            </div>
            <div className="max-h-80 overflow-y-auto divide-y divide-white/5">
              {notifications.length === 0 ? (
                <p className="p-4 text-center text-sm text-white/30">No notifications</p>
              ) : (
                notifications.map(n => (
                  <div key={n.id} className={`p-4 hover:bg-white/3 transition-colors ${!n.read ? 'bg-brand-600/5' : ''}`}>
                    <div className="flex items-start gap-3">
                      {!n.read && <div className="w-1.5 h-1.5 rounded-full bg-brand-500 mt-1.5 flex-shrink-0" />}
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-white leading-snug">{n.title}</p>
                        <p className="text-xs text-white/40 mt-0.5 truncate">{n.body}</p>
                        <p className="text-[10px] text-white/25 mt-1">{formatRelativeTime(n.createdAt)}</p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
