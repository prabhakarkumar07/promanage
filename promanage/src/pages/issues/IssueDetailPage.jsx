import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchIssueById, transitionIssue } from '@/store/slices/issueSlice'
import { PriorityBadge, TypeBadge, StatusBadge, Avatar, Modal, FormField } from '@/components/common/index'
import AttachmentPanel from '@/components/issue/AttachmentPanel'
import CommentThread from '@/components/issue/CommentThread'
import WatcherPanel from '@/components/issue/WatcherPanel'
import { formatDate, formatRelativeTime } from '@/hooks/useFormatters'
import { ArrowsRightLeftIcon } from '@heroicons/react/24/outline'

export default function IssueDetailPage() {
  const { id } = useParams()
  const dispatch = useDispatch()
  const { selectedIssue: issue, loading } = useSelector(s => s.issue)
  const [transitionOpen, setTransitionOpen] = useState(false)
  const [statusId, setStatusId]             = useState('')
  const [comment, setComment]               = useState('')
  const [commentCount, setCommentCount]     = useState(0)
  const [watcherCount, setWatcherCount]     = useState(0)
  const [transitioning, setTransitioning]   = useState(false)

  useEffect(() => { dispatch(fetchIssueById(id)) }, [id, dispatch])
  useEffect(() => { setCommentCount(issue?.commentCount || 0) }, [issue?.id, issue?.commentCount])
  useEffect(() => { setWatcherCount(issue?.watcherCount || 0) }, [issue?.id, issue?.watcherCount])

  const handleTransition = async (e) => {
    e.preventDefault()
    if (!statusId) return
    setTransitioning(true)
    const res = await dispatch(transitionIssue({ id, data: { statusId, comment: comment || undefined } }))
    setTransitioning(false)
    if (transitionIssue.fulfilled.match(res)) { setTransitionOpen(false); setStatusId(''); setComment('') }
  }

  if (loading && !issue) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )
  if (!issue) return <div className="text-white/40 text-center py-16">Issue not found</div>

  const meta = [
    { label: 'Status',   value: <StatusBadge status={issue.status} /> },
    { label: 'Priority', value: <PriorityBadge priority={issue.priority} /> },
    { label: 'Type',     value: <TypeBadge type={issue.type} /> },
    { label: 'Reporter', value: (
      <div className="flex items-center gap-2">
        <Avatar user={issue.reporter} size="sm" />
        <span className="text-white/70 text-sm">{issue.reporter?.fullName || issue.reporter?.username}</span>
      </div>
    )},
    { label: 'Assignee', value: issue.assignee
      ? <div className="flex items-center gap-2"><Avatar user={issue.assignee} size="sm" /><span className="text-white/70 text-sm">{issue.assignee?.fullName}</span></div>
      : <span className="text-white/25 text-sm italic">Unassigned</span>
    },
    { label: 'Project', value: <Link to={`/projects/${issue.project?.id}`} className="text-brand-400 hover:text-brand-300 text-sm">{issue.project?.name}</Link> },
    { label: 'Created', value: <span className="text-white/40 text-xs">{formatDate(issue.createdAt)}</span> },
    { label: 'Updated', value: <span className="text-white/40 text-xs">{formatRelativeTime(issue.updatedAt)}</span> },
    ...(issue.dueDate ? [{ label: 'Due', value: <span className="text-yellow-400 text-xs font-medium">{formatDate(issue.dueDate)}</span> }] : []),
    ...(issue.storyPoints != null ? [{ label: 'Points', value: <span className="text-white/60 text-sm font-mono">{issue.storyPoints} SP</span> }] : []),
    { label: 'Watchers', value: <span className="text-white/60 text-sm font-mono">{watcherCount}</span> },
  ]

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      <nav className="flex items-center gap-2 text-sm text-white/30">
        <Link to="/projects" className="hover:text-white transition-colors">Projects</Link>
        <span>/</span>
        <Link to={`/projects/${issue.project?.id}`} className="hover:text-white transition-colors">{issue.project?.name}</Link>
        <span>/</span>
        <span className="font-mono text-brand-400">{issue.key}</span>
      </nav>

      <div className="flex items-start gap-4">
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <TypeBadge type={issue.type} />
            <span className="font-mono text-xs text-brand-400">{issue.key}</span>
            {issue.labels?.map(l => (
              <span key={l.id} className="badge bg-white/8 text-white/50 text-[10px]" style={{ borderLeft: `2px solid ${l.color || '#555'}` }}>{l.name}</span>
            ))}
          </div>
          <h1 className="font-display text-2xl font-700 text-white leading-tight">{issue.title}</h1>
        </div>
        <button onClick={() => setTransitionOpen(true)} className="btn-secondary text-xs flex-shrink-0">
          <ArrowsRightLeftIcon className="w-3.5 h-3.5" /> Transition
        </button>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          <div className="card p-5">
            <h2 className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-4">Description</h2>
            {issue.description
              ? <p className="text-white/70 text-sm leading-relaxed whitespace-pre-wrap">{issue.description}</p>
              : <p className="text-white/20 text-sm italic">No description provided.</p>}
          </div>

          <div className="card p-5">
            <h2 className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-4">
              Attachments ({issue.attachmentCount || 0})
            </h2>
            <AttachmentPanel issueId={issue.id} />
          </div>

          <div className="card p-5">
            <h2 className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-4">
              Activity ({commentCount})
            </h2>
            <CommentThread
              issueId={issue.id}
              initialCount={issue.commentCount || 0}
              onCountChange={setCommentCount}
            />
          </div>
        </div>

        <div className="space-y-4">
          <WatcherPanel
            issueId={issue.id}
            initialCount={issue.watcherCount || 0}
            onCountChange={setWatcherCount}
          />

          <div className="card p-4 divide-y divide-white/5">
            {meta.map(({ label, value }) => (
              <div key={label} className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <span className="text-[10px] text-white/25 uppercase tracking-wider min-w-[72px] pt-0.5 flex-shrink-0">{label}</span>
                <div className="text-right flex-1">{value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Modal open={transitionOpen} onClose={() => setTransitionOpen(false)} title={`Transition — ${issue.key}`} size="sm">
        <form onSubmit={handleTransition} className="space-y-4">
          <div className="flex items-center gap-3 p-3 rounded-lg bg-white/3 border border-white/8">
            <span className="text-xs text-white/40">Current:</span>
            <StatusBadge status={issue.status} />
          </div>
          <FormField label="New Status ID" required>
            <input type="text" placeholder="Status UUID…" value={statusId}
              onChange={e => setStatusId(e.target.value)} className="input font-mono text-xs" />
          </FormField>
          <FormField label="Comment (optional)">
            <textarea rows={3} placeholder="Note about this transition…" value={comment}
              onChange={e => setComment(e.target.value)} className="input resize-none text-sm" />
          </FormField>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setTransitionOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={transitioning || !statusId} className="btn-primary">
              {transitioning ? 'Applying…' : 'Apply'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
