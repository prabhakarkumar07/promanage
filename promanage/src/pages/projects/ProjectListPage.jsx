import { useEffect, useState, useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useSearchParams } from 'react-router-dom'
import { fetchProjects, createProject, archiveProject } from '@/store/slices/projectSlice'
import { DataTable, Modal, ConfirmDialog, FormField, Select, Pagination } from '@/components/common/index'
import { PlusIcon, LockClosedIcon, GlobeAltIcon } from '@heroicons/react/24/outline'
import { useDebounce } from '@/hooks/index'

const VISIBILITY_OPTS = [
  { value: 'PRIVATE',  label: 'Private'  },
  { value: 'INTERNAL', label: 'Internal' },
  { value: 'PUBLIC',   label: 'Public'   },
]

const COLUMNS = [
  {
    key: 'name', label: 'Project', sortable: true,
    render: (v, row) => (
      <Link to={`/projects/${row.id}`} className="flex items-center gap-3 group">
        <div className="w-8 h-8 rounded-lg bg-brand-600/20 border border-brand-500/20 flex items-center justify-center flex-shrink-0">
          <span className="text-xs font-bold text-brand-400">{row.key?.[0]}</span>
        </div>
        <div>
          <p className="font-medium text-white group-hover:text-brand-300 transition-colors">{v}</p>
          <p className="text-xs text-white/35 font-mono">{row.key}</p>
        </div>
      </Link>
    ),
  },
  { key: 'visibility', label: 'Visibility',
    render: (v) => (
      <span className="flex items-center gap-1.5 text-xs text-white/50">
        {v === 'PUBLIC' ? <GlobeAltIcon className="w-3.5 h-3.5" /> : <LockClosedIcon className="w-3.5 h-3.5" />}
        {v}
      </span>
    ),
  },
  { key: 'memberCount', label: 'Members', render: v => <span className="text-white/50 text-sm">{v}</span> },
  { key: 'owner',       label: 'Owner',   render: v => <span className="text-white/50 text-sm">{v?.fullName || v?.username}</span> },
  { key: 'actions',     label: '',
    render: (_, row) => <RowActions project={row} />,
  },
]

function RowActions({ project }) {
  const dispatch = useDispatch()
  const [confirmOpen, setConfirmOpen] = useState(false)
  return (
    <>
      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <Link to={`/projects/${project.id}`} className="btn-ghost px-2 py-1 text-xs">Open</Link>
        <button onClick={() => setConfirmOpen(true)} className="btn-danger px-2 py-1 text-xs">Archive</button>
      </div>
      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => dispatch(archiveProject(project.id))}
        title="Archive Project"
        message={`Archive "${project.name}"? Issues remain accessible but the project will be hidden.`}
        danger
      />
    </>
  )
}

const EMPTY_FORM = { key: '', name: '', description: '', visibility: 'PRIVATE' }

export default function ProjectListPage() {
  const dispatch = useDispatch()
  const [searchParams] = useSearchParams()
  const { projectList, loading, pagination } = useSelector(s => s.project)

  const [page, setPage]         = useState(0)
  const [search, setSearch]     = useState(searchParams.get('search') || '')
  const [myProjects, setMy]     = useState(false)
  const [createOpen, setCreate] = useState(false)
  const [form, setForm]         = useState(EMPTY_FORM)
  const [formErr, setFormErr]   = useState({})
  const [saving, setSaving]     = useState(false)

  const debouncedSearch = useDebounce(search, 400)

  const load = useCallback(() => {
    dispatch(fetchProjects({ page, size: 20, search: debouncedSearch || undefined, myProjects }))
  }, [dispatch, page, debouncedSearch, myProjects])

  useEffect(() => { load() }, [load])
  useEffect(() => { setPage(0) }, [debouncedSearch, myProjects])

  const setField = (k, v) => {
    setForm(f => ({ ...f, [k]: v }))
    if (formErr[k]) setFormErr(e => ({ ...e, [k]: '' }))
  }

  const validateCreate = () => {
    const errs = {}
    if (!form.key.trim())  errs.key  = 'Key required (e.g. PROJ)'
    if (!form.name.trim()) errs.name = 'Name required'
    if (!/^[A-Z0-9]+$/.test(form.key.toUpperCase())) errs.key = 'Uppercase letters/numbers only'
    setFormErr(errs)
    return Object.keys(errs).length === 0
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!validateCreate()) return
    setSaving(true)
    const res = await dispatch(createProject({ ...form, key: form.key.toUpperCase() }))
    setSaving(false)
    if (createProject.fulfilled.match(res)) {
      setCreate(false)
      setForm(EMPTY_FORM)
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-700 text-white">Projects</h1>
          <p className="text-white/40 text-sm mt-1">{pagination.totalElements ?? 0} projects total</p>
        </div>
        <button onClick={() => setCreate(true)} className="btn-primary">
          <PlusIcon className="w-4 h-4" />
          New Project
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="text"
          placeholder="Search projects…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="input h-9 w-64 text-sm"
        />
        <button
          onClick={() => setMy(v => !v)}
          className={`btn text-sm h-9 ${myProjects ? 'btn-primary' : 'btn-secondary'}`}
        >
          My Projects
        </button>
      </div>

      {/* Table */}
      <DataTable
        columns={COLUMNS}
        data={projectList}
        loading={loading}
        emptyMessage="No projects found"
      />

      <Pagination
        page={page}
        totalPages={pagination.totalPages || 0}
        onPageChange={setPage}
      />

      {/* Create modal */}
      <Modal open={createOpen} onClose={() => { setCreate(false); setForm(EMPTY_FORM) }} title="Create Project">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Key" error={formErr.key} required>
              <input type="text" placeholder="PROJ" maxLength={10}
                value={form.key} onChange={e => setField('key', e.target.value.toUpperCase())}
                className={`input font-mono tracking-widest uppercase ${formErr.key ? 'border-red-500/50' : ''}`} />
            </FormField>
            <FormField label="Visibility" required>
              <Select value={form.visibility} onChange={v => setField('visibility', v)} options={VISIBILITY_OPTS} placeholder="" />
            </FormField>
          </div>

          <FormField label="Name" error={formErr.name} required>
            <input type="text" placeholder="My Awesome Project"
              value={form.name} onChange={e => setField('name', e.target.value)}
              className={`input ${formErr.name ? 'border-red-500/50' : ''}`} />
          </FormField>

          <FormField label="Description">
            <textarea rows={3} placeholder="What is this project about?"
              value={form.description} onChange={e => setField('description', e.target.value)}
              className="input resize-none" />
          </FormField>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setCreate(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Creating…' : 'Create Project'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
