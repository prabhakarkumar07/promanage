import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { addMember, removeMember } from '@/store/slices/projectSlice'
import { Modal, FormField, Select, ConfirmDialog, Avatar } from '@/components/common/index'
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline'

const ROLE_OPTS = [
  { value: 'OWNER',  label: 'Owner'  },
  { value: 'ADMIN',  label: 'Admin'  },
  { value: 'MEMBER', label: 'Member' },
  { value: 'VIEWER', label: 'Viewer' },
]

const ROLE_BADGE = {
  OWNER:  'bg-yellow-500/20 text-yellow-400',
  ADMIN:  'bg-brand-600/20 text-brand-400',
  MEMBER: 'bg-white/10 text-white/50',
  VIEWER: 'bg-white/5 text-white/30',
}

export default function ProjectMembersPanel({ projectId }) {
  const dispatch = useDispatch()
  const { selectedProject } = useSelector(s => s.project)
  const { users }           = useSelector(s => s.user)
  const members = selectedProject?.members || []

  const [addOpen, setAddOpen]   = useState(false)
  const [form, setForm]         = useState({ userId: '', role: 'MEMBER' })
  const [saving, setSaving]     = useState(false)
  const [removeTarget, setRmv]  = useState(null)

  // Only users not already members
  const availableUsers = users.filter(u => !members.some(m => m.user?.id === u.id))

  const handleAdd = async (e) => {
    e.preventDefault()
    if (!form.userId) return
    setSaving(true)
    const res = await dispatch(addMember({ id: projectId, data: form }))
    setSaving(false)
    if (addMember.fulfilled.match(res)) {
      setAddOpen(false)
      setForm({ userId: '', role: 'MEMBER' })
    }
  }

  const handleRemove = async () => {
    if (!removeTarget) return
    await dispatch(removeMember({ id: projectId, uid: removeTarget.user.id }))
    setRmv(null)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold text-white/40 uppercase tracking-wider">
          Members ({members.length})
        </h3>
        <button onClick={() => setAddOpen(true)} className="btn-secondary text-xs px-2.5 py-1.5">
          <PlusIcon className="w-3.5 h-3.5" />
          Add
        </button>
      </div>

      {members.length === 0 ? (
        <p className="text-xs text-white/20 italic">No members yet</p>
      ) : (
        <div className="space-y-1.5">
          {members.map(m => (
            <div key={m.user?.id}
              className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-white/4 transition-colors group">
              <Avatar user={m.user} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white/80 truncate">
                  {m.user?.fullName || m.user?.username}
                </p>
                <p className="text-[10px] text-white/30">{m.user?.email}</p>
              </div>
              <span className={`badge text-[10px] ${ROLE_BADGE[m.role] || ROLE_BADGE.MEMBER}`}>
                {m.role}
              </span>
              {m.role !== 'OWNER' && (
                <button
                  onClick={() => setRmv(m)}
                  className="opacity-0 group-hover:opacity-100 p-1 text-white/20 hover:text-red-400 transition-all rounded"
                >
                  <TrashIcon className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add member modal */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Member" size="sm">
        <form onSubmit={handleAdd} className="space-y-4">
          <FormField label="User" required>
            <Select
              value={form.userId}
              onChange={v => setForm(f => ({ ...f, userId: v }))}
              options={availableUsers.map(u => ({ value: u.id, label: `${u.fullName || u.username} (${u.email})` }))}
              placeholder="Select a user…"
            />
          </FormField>
          <FormField label="Role" required>
            <Select
              value={form.role}
              onChange={v => setForm(f => ({ ...f, role: v }))}
              options={ROLE_OPTS.filter(r => r.value !== 'OWNER')}
              placeholder=""
            />
          </FormField>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setAddOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving || !form.userId} className="btn-primary">
              {saving ? 'Adding…' : 'Add Member'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Remove confirm */}
      <ConfirmDialog
        open={!!removeTarget}
        onClose={() => setRmv(null)}
        onConfirm={handleRemove}
        title="Remove Member"
        message={`Remove ${removeTarget?.user?.fullName || removeTarget?.user?.username} from this project?`}
        danger
      />
    </div>
  )
}
