import { useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { useSelector } from 'react-redux'
import { watcherApi } from '@/api/apis'
import { Avatar } from '@/components/common/index'
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline'

export default function WatcherPanel({ issueId, initialCount = 0, onCountChange }) {
  const { user } = useSelector(s => s.auth)
  const [watchers, setWatchers] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true
    setLoading(true)
    watcherApi.list(issueId)
      .then(res => {
        if (!active) return
        setWatchers(res.data || [])
        onCountChange?.(res.data?.length ?? initialCount)
      })
      .catch(err => toast.error(err?.response?.data?.message || 'Unable to load watchers'))
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [issueId])

  const watching = useMemo(
    () => watchers.some(watcher => watcher.id === user?.id),
    [watchers, user?.id]
  )

  const toggle = async () => {
    setSaving(true)
    try {
      if (watching) {
        await watcherApi.unwatchMe(issueId)
        setWatchers(items => items.filter(item => item.id !== user?.id))
        onCountChange?.(Math.max(watchers.length - 1, 0))
        toast.success('Stopped watching')
      } else {
        const res = await watcherApi.watchMe(issueId)
        setWatchers(res.data || [])
        onCountChange?.(res.data?.length || 0)
        toast.success('Watching issue')
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to update watchers')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="card p-4 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-[10px] text-white/25 uppercase tracking-wider">Watchers</h2>
          <p className="text-sm text-white/60">{loading ? 'Loading...' : `${watchers.length} watching`}</p>
        </div>
        <button type="button" onClick={toggle} disabled={saving || loading} className="btn-secondary text-xs">
          {watching ? <EyeSlashIcon className="w-3.5 h-3.5" /> : <EyeIcon className="w-3.5 h-3.5" />}
          {watching ? 'Unwatch' : 'Watch'}
        </button>
      </div>

      {!loading && watchers.length > 0 && (
        <div className="flex -space-x-2 overflow-hidden">
          {watchers.slice(0, 8).map(watcher => (
            <div key={watcher.id} title={watcher.fullName || watcher.username} className="rounded-full ring-2 ring-[#10121a]">
              <Avatar user={watcher} size="sm" />
            </div>
          ))}
          {watchers.length > 8 && (
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-[10px] text-white/50 ring-2 ring-[#10121a]">
              +{watchers.length - 8}
            </span>
          )}
        </div>
      )}
    </div>
  )
}
