// ─── ProjectDetailPage.jsx ────────────────────────────────────────────────────
import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchProjectById } from '@/store/slices/projectSlice'
import { fetchIssues, createIssue, setFilters, transitionIssue } from '@/store/slices/issueSlice'
import { fetchUsers } from '@/store/slices/userSlice'
import { projectApi } from '@/api/apis'
import { DataTable, Modal, FormField, Select, PriorityBadge, TypeBadge, StatusBadge, Pagination } from '@/components/common/index'
import KanbanBoard from '@/components/project/KanbanBoard'
import SprintBacklog from '@/components/project/SprintBacklog'
import { PlusIcon } from '@heroicons/react/24/outline'
import { formatRelativeTime } from '@/hooks/useFormatters'

const TYPE_OPTS     = ['EPIC','STORY','TASK','BUG','SUB_TASK'].map(v=>({value:v,label:v}))
const PRIORITY_OPTS = ['CRITICAL','HIGH','MEDIUM','LOW','NONE'].map(v=>({value:v,label:v}))

const ISSUE_COLS = [
  { key:'key',      label:'Key',      render:(_,r)=>(<Link to={`/issues/${r.id}`} className="font-mono text-brand-400 hover:text-brand-300 text-xs">{r.key}</Link>) },
  { key:'title',    label:'Title',    render:(v,r)=>(<Link to={`/issues/${r.id}`} className="text-white/80 hover:text-white text-sm">{v}</Link>) },
  { key:'type',     label:'Type',     render:v=><TypeBadge type={v} /> },
  { key:'priority', label:'Priority', render:v=><PriorityBadge priority={v} /> },
  { key:'status',   label:'Status',   render:v=><StatusBadge status={v} /> },
  { key:'assignee', label:'Assignee', render:v=><span className="text-white/40 text-xs">{v?.fullName||v?.username||'Unassigned'}</span> },
  { key:'updatedAt',label:'Updated',  render:v=><span className="text-white/25 text-xs">{formatRelativeTime(v)}</span> },
]

export function ProjectDetailPage() {
  const { id } = useParams()
  const dispatch = useDispatch()
  const { selectedProject, loading: pLoading } = useSelector(s => s.project)
  const { issues, loading: iLoading, filters, pagination } = useSelector(s => s.issue)
  const { users } = useSelector(s => s.user)
  const [page, setPage]         = useState(0)
  const [createOpen, setCreate] = useState(false)
  const [form, setForm]         = useState({ title:'', type:'TASK', priority:'MEDIUM', assigneeId:'', description:'' })
  const [saving, setSaving]     = useState(false)
  const [view, setView]         = useState('board')
  const [statuses, setStatuses] = useState([])
  const [statusLoading, setStatusLoading] = useState(false)
  const [movingIssueId, setMovingIssueId] = useState('')

  useEffect(() => {
    dispatch(fetchProjectById(id))
    dispatch(fetchUsers({ page: 0, size: 100 }))
    setStatusLoading(true)
    projectApi.statuses(id)
      .then(res => setStatuses(res.data || []))
      .catch(() => setStatuses([]))
      .finally(() => setStatusLoading(false))
  }, [id, dispatch])

  useEffect(() => {
    dispatch(fetchIssues({ projectId: id, page, size: 20, ...filters }))
  }, [id, page, filters, dispatch])

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) return
    setSaving(true)
    const payload = {
      ...form,
      projectId: id,
      assigneeId: form.assigneeId || undefined,
    }
    const res = await dispatch(createIssue(payload))
    setSaving(false)
    if (createIssue.fulfilled.match(res)) {
      setCreate(false)
      setForm({ title:'', type:'TASK', priority:'MEDIUM', assigneeId:'', description:'' })
    }
  }

  const handleBoardMove = async (issue, statusId) => {
    setMovingIssueId(issue.id)
    await dispatch(transitionIssue({ id: issue.id, data: { statusId } }))
    setMovingIssueId('')
  }

  if (pLoading && !selectedProject) {
    return <div className="flex items-center justify-center h-64"><div className="w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" /></div>
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-white/40 text-sm mb-1">
            <Link to="/projects" className="hover:text-white transition-colors">Projects</Link>
            <span>/</span>
            <span className="font-mono text-brand-400">{selectedProject?.key}</span>
          </div>
          <h1 className="font-display text-2xl font-700 text-white">{selectedProject?.name}</h1>
          {selectedProject?.description && <p className="text-white/40 text-sm mt-1">{selectedProject.description}</p>}
        </div>
        <button onClick={() => setCreate(true)} className="btn-primary">
          <PlusIcon className="w-4 h-4" /> New Issue
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <Select value={filters.type} onChange={v => { dispatch(setFilters({type:v})); setPage(0) }}
            options={TYPE_OPTS} placeholder="All Types" className="h-8 text-xs w-36" />
          <Select value={filters.priority} onChange={v => { dispatch(setFilters({priority:v})); setPage(0) }}
            options={PRIORITY_OPTS} placeholder="All Priorities" className="h-8 text-xs w-40" />
        </div>
        <div className="flex rounded-lg border border-white/8 bg-white/3 p-1">
          <button type="button" onClick={() => setView('board')} className={`rounded-md px-3 py-1.5 text-xs ${view === 'board' ? 'bg-brand-600 text-white' : 'text-white/45 hover:text-white'}`}>Board</button>
          <button type="button" onClick={() => setView('backlog')} className={`rounded-md px-3 py-1.5 text-xs ${view === 'backlog' ? 'bg-brand-600 text-white' : 'text-white/45 hover:text-white'}`}>Backlog</button>
          <button type="button" onClick={() => setView('list')} className={`rounded-md px-3 py-1.5 text-xs ${view === 'list' ? 'bg-brand-600 text-white' : 'text-white/45 hover:text-white'}`}>List</button>
        </div>
      </div>

      {view === 'backlog' ? (
        <SprintBacklog projectId={id} />
      ) : view === 'board' ? (
        <KanbanBoard
          issues={issues}
          statuses={statuses}
          users={users}
          loading={iLoading || statusLoading}
          movingIssueId={movingIssueId}
          onMove={handleBoardMove}
        />
      ) : (
        <>
          <DataTable columns={ISSUE_COLS} data={issues} loading={iLoading} emptyMessage="No issues found" />
          <Pagination page={page} totalPages={pagination.totalPages||0} onPageChange={setPage} />
        </>
      )}

      {/* Create issue modal */}
      <Modal open={createOpen} onClose={() => setCreate(false)} title="Create Issue">
        <form onSubmit={handleCreate} className="space-y-4">
          <FormField label="Title" required>
            <input type="text" placeholder="Describe the issue…"
              value={form.title} onChange={e => setForm(f=>({...f,title:e.target.value}))} className="input" />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Type">
              <Select value={form.type} onChange={v=>setForm(f=>({...f,type:v}))} options={TYPE_OPTS} placeholder="" />
            </FormField>
            <FormField label="Priority">
              <Select value={form.priority} onChange={v=>setForm(f=>({...f,priority:v}))} options={PRIORITY_OPTS} placeholder="" />
            </FormField>
          </div>
          <FormField label="Assignee">
            <Select
              value={form.assigneeId}
              onChange={v=>setForm(f=>({...f,assigneeId:v}))}
              options={users.map(u => ({ value: u.id, label: `${u.fullName || u.username} (${u.email})` }))}
              placeholder="Unassigned"
            />
          </FormField>
          <FormField label="Description">
            <textarea rows={3} value={form.description}
              onChange={e=>setForm(f=>({...f,description:e.target.value}))}
              placeholder="More details…" className="input resize-none" />
          </FormField>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setCreate(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Creating…' : 'Create'}</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
export default ProjectDetailPage
