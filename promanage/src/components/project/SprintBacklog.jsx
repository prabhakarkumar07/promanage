import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { sprintApi } from '@/api/apis'
import { Modal, FormField, PriorityBadge, TypeBadge, StatusBadge } from '@/components/common/index'
import { PlusIcon, PlayIcon, CheckIcon } from '@heroicons/react/24/outline'

export default function SprintBacklog({ projectId }) {
  const [sprints, setSprints] = useState([])
  const [backlog, setBacklog] = useState([])
  const [sprintIssues, setSprintIssues] = useState({})
  const [loading, setLoading] = useState(true)
  const [createOpen, setCreateOpen] = useState(false)
  const [form, setForm] = useState({ name: '', goal: '', startDate: '', endDate: '' })
  const [saving, setSaving] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const [sprintRes, backlogRes] = await Promise.all([
        sprintApi.list(projectId, { page: 0, size: 20 }),
        sprintApi.backlog(projectId, { page: 0, size: 100 }),
      ])
      const sprintRows = sprintRes.data.content || []
      setSprints(sprintRows)
      setBacklog(backlogRes.data.content || [])
      const issuePairs = await Promise.all(
        sprintRows.map(async sprint => [sprint.id, (await sprintApi.issues(sprint.id)).data || []])
      )
      setSprintIssues(Object.fromEntries(issuePairs))
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to load backlog')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [projectId])

  const createSprint = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) return
    setSaving(true)
    try {
      await sprintApi.create(projectId, cleanForm(form))
      setCreateOpen(false)
      setForm({ name: '', goal: '', startDate: '', endDate: '' })
      toast.success('Sprint created')
      await load()
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to create sprint')
    } finally {
      setSaving(false)
    }
  }

  const runAction = async (action, success) => {
    try {
      await action()
      toast.success(success)
      await load()
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Action failed')
    }
  }

  const targetSprints = sprints.filter(sprint => sprint.status !== 'COMPLETED')

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-white">Sprint Planning</h2>
          <p className="text-sm text-white/35">Plan work from backlog into upcoming and active sprints.</p>
        </div>
        <button type="button" onClick={() => setCreateOpen(true)} className="btn-primary">
          <PlusIcon className="h-4 w-4" /> New Sprint
        </button>
      </div>

      {loading ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="skeleton h-72 rounded-lg" />
          <div className="skeleton h-72 rounded-lg" />
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="space-y-4">
            {sprints.length === 0 ? (
              <div className="rounded-lg border border-white/8 p-8 text-center text-sm text-white/30">No sprints yet</div>
            ) : sprints.map(sprint => (
              <section key={sprint.id} className="rounded-lg border border-white/8 bg-white/[0.025]">
                <div className="flex items-start justify-between gap-3 border-b border-white/8 p-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-white/80">{sprint.name}</h3>
                      <span className={`badge ${sprint.status === 'ACTIVE' ? 'bg-green-500/20 text-green-400' : sprint.status === 'COMPLETED' ? 'bg-white/10 text-white/35' : 'bg-yellow-500/20 text-yellow-400'}`}>
                        {sprint.status}
                      </span>
                    </div>
                    {sprint.goal && <p className="mt-1 text-sm text-white/45">{sprint.goal}</p>}
                    <p className="mt-2 text-xs text-white/25">{sprint.issueCount} issues · {sprint.totalStoryPoints || 0} SP</p>
                  </div>
                  <div className="flex gap-2">
                    {sprint.status === 'PLANNED' && (
                      <button type="button" onClick={() => runAction(() => sprintApi.start(sprint.id), 'Sprint started')} className="btn-secondary text-xs">
                        <PlayIcon className="h-3.5 w-3.5" /> Start
                      </button>
                    )}
                    {sprint.status === 'ACTIVE' && (
                      <button type="button" onClick={() => runAction(() => sprintApi.complete(sprint.id), 'Sprint completed')} className="btn-secondary text-xs">
                        <CheckIcon className="h-3.5 w-3.5" /> Complete
                      </button>
                    )}
                  </div>
                </div>

                <div className="space-y-2 p-3">
                  {(sprintIssues[sprint.id] || []).length === 0 ? (
                    <p className="py-3 text-center text-xs text-white/20">No issues planned</p>
                  ) : sprintIssues[sprint.id].map(issue => (
                    <IssueRow key={issue.id} issue={issue}>
                      {sprint.status !== 'COMPLETED' && (
                        <button type="button" onClick={() => runAction(() => sprintApi.removeIssue(sprint.id, issue.id), 'Issue moved to backlog')} className="text-xs text-white/30 hover:text-white">
                          Remove
                        </button>
                      )}
                    </IssueRow>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <section className="rounded-lg border border-white/8 bg-white/[0.025]">
            <div className="border-b border-white/8 p-4">
              <h3 className="font-semibold text-white/80">Backlog</h3>
              <p className="text-xs text-white/30">{backlog.length} unplanned issues</p>
            </div>
            <div className="space-y-2 p-3">
              {backlog.length === 0 ? (
                <p className="py-8 text-center text-sm text-white/25">Backlog is empty</p>
              ) : backlog.map(issue => (
                <IssueRow key={issue.id} issue={issue}>
                  {targetSprints.length > 0 && (
                    <select
                      value=""
                      onChange={e => e.target.value && runAction(() => sprintApi.addIssue(e.target.value, issue.id), 'Issue added to sprint')}
                      className="input h-8 w-36 text-xs"
                    >
                      <option value="">Add to...</option>
                      {targetSprints.map(sprint => <option key={sprint.id} value={sprint.id}>{sprint.name}</option>)}
                    </select>
                  )}
                </IssueRow>
              ))}
            </div>
          </section>
        </div>
      )}

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create Sprint">
        <form onSubmit={createSprint} className="space-y-4">
          <FormField label="Name" required>
            <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="input" placeholder="Sprint 1" />
          </FormField>
          <FormField label="Goal">
            <textarea rows={3} value={form.goal} onChange={e => setForm(f => ({ ...f, goal: e.target.value }))} className="input resize-none" placeholder="What should this sprint accomplish?" />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Start">
              <input type="date" value={form.startDate} onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))} className="input" />
            </FormField>
            <FormField label="End">
              <input type="date" value={form.endDate} onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))} className="input" />
            </FormField>
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setCreateOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Creating...' : 'Create'}</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

function IssueRow({ issue, children }) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-white/6 bg-[#151821] p-3">
      <div className="min-w-0 flex-1">
        <div className="mb-1 flex flex-wrap items-center gap-2">
          <Link to={`/issues/${issue.id}`} className="font-mono text-xs text-brand-400 hover:text-brand-300">{issue.key}</Link>
          <TypeBadge type={issue.type} />
          <PriorityBadge priority={issue.priority} />
          <StatusBadge status={issue.status} />
        </div>
        <Link to={`/issues/${issue.id}`} className="block truncate text-sm text-white/75 hover:text-white">{issue.title}</Link>
      </div>
      {children}
    </div>
  )
}

function cleanForm(form) {
  return Object.fromEntries(Object.entries(form).filter(([, value]) => value !== ''))
}
