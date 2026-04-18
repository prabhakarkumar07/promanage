import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { PriorityBadge, TypeBadge, Avatar } from '@/components/common/index'
import { ChatBubbleLeftIcon, PaperClipIcon } from '@heroicons/react/24/outline'

const WIP_LIMIT = 5

export default function KanbanBoard({ issues = [], statuses = [], users = [], loading, movingIssueId, onMove }) {
  const [dragId, setDragId] = useState(null)
  const [filters, setFilters] = useState({ assigneeId: '', priority: '' })

  const visibleIssues = useMemo(() => issues.filter(issue => {
    const assigneeOk = !filters.assigneeId || issue.assignee?.id === filters.assigneeId
    const priorityOk = !filters.priority || issue.priority === filters.priority
    return assigneeOk && priorityOk
  }), [issues, filters])

  const columns = useMemo(() => {
    const base = statuses.length > 0 ? statuses : inferStatuses(visibleIssues)
    return base.map(status => ({
      ...status,
      issues: visibleIssues.filter(issue => (issue.status?.id || 'none') === status.id),
    }))
  }, [statuses, visibleIssues])

  const handleDrop = (statusId) => {
    if (!dragId || !statusId) return
    const issue = issues.find(item => item.id === dragId)
    setDragId(null)
    if (!issue || issue.status?.id === statusId) return
    onMove(issue, statusId)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={filters.assigneeId}
          onChange={e => setFilters(f => ({ ...f, assigneeId: e.target.value }))}
          className="input h-8 w-44 text-xs"
        >
          <option value="">All assignees</option>
          {users.map(user => (
            <option key={user.id} value={user.id}>{user.fullName || user.username}</option>
          ))}
        </select>
        <select
          value={filters.priority}
          onChange={e => setFilters(f => ({ ...f, priority: e.target.value }))}
          className="input h-8 w-40 text-xs"
        >
          <option value="">All priorities</option>
          {['CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'NONE'].map(priority => (
            <option key={priority} value={priority}>{priority}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="grid gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-96 rounded-lg" />)}
        </div>
      ) : (
        <div className="grid gap-4 overflow-x-auto pb-2 lg:grid-cols-4">
          {columns.map(column => (
            <section
              key={column.id}
              onDragOver={e => e.preventDefault()}
              onDrop={() => handleDrop(column.id)}
              className="min-h-[28rem] rounded-lg border border-white/8 bg-white/[0.025]"
            >
              <div className="flex items-center justify-between gap-3 border-b border-white/8 px-3 py-3">
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-semibold text-white/75">{column.name}</h3>
                  <p className={`text-xs ${column.issues.length > WIP_LIMIT ? 'text-orange-400' : 'text-white/30'}`}>
                    {column.issues.length} issues / WIP {WIP_LIMIT}
                  </p>
                </div>
                <span className="h-2.5 w-2.5 flex-shrink-0 rounded-full" style={{ backgroundColor: column.color || '#64748b' }} />
              </div>

              <div className="space-y-3 p-3">
                {column.issues.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-white/8 px-3 py-8 text-center text-xs text-white/20">
                    Drop issues here
                  </div>
                ) : column.issues.map(issue => (
                  <IssueBoardCard
                    key={issue.id}
                    issue={issue}
                    dragging={dragId === issue.id}
                    moving={movingIssueId === issue.id}
                    onDragStart={() => setDragId(issue.id)}
                    onDragEnd={() => setDragId(null)}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}

function IssueBoardCard({ issue, dragging, moving, onDragStart, onDragEnd }) {
  return (
    <Link
      to={`/issues/${issue.id}`}
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onClick={e => { if (dragging) e.preventDefault() }}
      className={`block rounded-lg border border-white/8 bg-[#151821] p-3 transition hover:border-brand-500/30 ${dragging ? 'opacity-50' : ''} ${moving ? 'pointer-events-none opacity-60' : ''}`}
    >
      <div className="mb-2 flex items-center gap-2">
        <TypeBadge type={issue.type} />
        <span className="font-mono text-[10px] text-brand-400/70">{issue.key}</span>
      </div>
      <p className="mb-3 line-clamp-3 text-sm font-medium leading-snug text-white/80">{issue.title}</p>
      <div className="mb-3 flex flex-wrap gap-1">
        <PriorityBadge priority={issue.priority} />
        {issue.labels?.slice(0, 2).map(label => (
          <span key={label.id} className="badge bg-white/5 text-[10px] text-white/40">{label.name}</span>
        ))}
      </div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 text-[10px] text-white/25">
          {issue.commentCount > 0 && <span className="flex items-center gap-1"><ChatBubbleLeftIcon className="h-3 w-3" />{issue.commentCount}</span>}
          {issue.attachmentCount > 0 && <span className="flex items-center gap-1"><PaperClipIcon className="h-3 w-3" />{issue.attachmentCount}</span>}
        </div>
        {issue.assignee ? <Avatar user={issue.assignee} size="sm" /> : <span className="text-[10px] text-white/25">Unassigned</span>}
      </div>
    </Link>
  )
}

function inferStatuses(issues) {
  const map = new Map()
  issues.forEach(issue => {
    if (issue.status?.id) map.set(issue.status.id, issue.status)
  })
  return Array.from(map.values())
}
