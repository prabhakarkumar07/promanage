// AdminUsersPage.jsx
import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchUsers } from '@/store/store'
import { DataTable, Modal, Pagination, Avatar } from '@/components/common/index'
import { updateUserRoles } from '@/store/store'
import { formatDate } from '@/hooks/useFormatters'

const ROLE_OPTIONS = ['ADMIN','MEMBER','VIEWER']

const COLUMNS = [
  { key:'fullName', label:'User', render:(v,r)=>(
    <div className="flex items-center gap-3">
      <Avatar user={r} size="sm" />
      <div><p className="text-sm font-medium text-white">{v || r.username}</p>
      <p className="text-xs text-white/35">{r.email}</p></div>
    </div>
  )},
  { key:'roles', label:'Roles', render:v=>(
    <div className="flex flex-wrap gap-1">
      {v?.map(r=><span key={r.id} className="badge bg-brand-600/20 text-brand-400 text-[10px]">{r.name}</span>)}
    </div>
  )},
  { key:'active', label:'Status', render:v=>
    <span className={`badge ${v?'bg-green-500/20 text-green-400':'bg-red-500/20 text-red-400'}`}>{v?'Active':'Inactive'}</span>
  },
  { key:'createdAt', label:'Joined', render:v=><span className="text-white/30 text-xs">{formatDate(v)}</span> },
  { key:'actions',   label:'',       render:(_,r)=><EditRolesButton user={r} /> },
]

function EditRolesButton({ user }) {
  const dispatch = useDispatch()
  const [open, setOpen]     = useState(false)
  const [roleIds, setRoles] = useState(user.roles?.map(r=>r.id)||[])
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    await dispatch(updateUserRoles({ id: user.id, data: { roleIds } }))
    setSaving(false)
    setOpen(false)
  }

  return (
    <>
      <button onClick={() => setOpen(true)} className="btn-secondary text-xs px-2 py-1">Edit Roles</button>
      <Modal open={open} onClose={() => setOpen(false)} title={`Roles — ${user.username}`} size="sm">
        <div className="space-y-2 mb-5">
          {ROLE_OPTIONS.map(role => (
            <label key={role} className="flex items-center gap-3 cursor-pointer p-2 rounded-lg hover:bg-white/4">
              <input type="checkbox" checked={roleIds.includes(role)}
                onChange={e => setRoles(prev => e.target.checked ? [...prev,role] : prev.filter(r=>r!==role))}
                className="rounded border-white/20" />
              <span className="text-sm text-white/70">{role}</span>
            </label>
          ))}
        </div>
        <div className="flex justify-end gap-3">
          <button onClick={() => setOpen(false)} className="btn-secondary">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="btn-primary">{saving?'Saving…':'Save'}</button>
        </div>
      </Modal>
    </>
  )
}

export default function AdminUsersPage() {
  const dispatch = useDispatch()
  const { users, loading, pagination } = useSelector(s => s.user)
  const [page, setPage] = useState(0)

  useEffect(() => { dispatch(fetchUsers({ page, size: 20 })) }, [dispatch, page])

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl font-700 text-white">Users</h1>
        <p className="text-white/40 text-sm mt-1">{pagination.totalElements ?? 0} users</p>
      </div>
      <DataTable columns={COLUMNS} data={users} loading={loading} emptyMessage="No users" />
      <Pagination page={page} totalPages={pagination.totalPages||0} onPageChange={setPage} />
    </div>
  )
}
