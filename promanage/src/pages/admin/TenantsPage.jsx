// ─── TenantsPage.jsx ──────────────────────────────────────────────────────────
import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchTenants, createTenant, deactivateTenant } from '@/store/store'
import { DataTable, Modal, FormField, Select, ConfirmDialog, Pagination } from '@/components/common/index'
import { PlusIcon } from '@heroicons/react/24/outline'
import { formatDate } from '@/hooks/useFormatters'

const PLAN_OPTS = ['FREE','PRO','ENTERPRISE'].map(v=>({value:v,label:v}))

const COLUMNS = [
  { key:'name',  label:'Tenant',  render:(v,r)=>(
    <div><p className="font-medium text-white">{v}</p><p className="text-xs font-mono text-white/35">{r.slug}</p></div>
  )},
  { key:'plan',   label:'Plan',   render:v=>(
    <span className={`badge ${v==='ENTERPRISE'?'bg-purple-500/20 text-purple-400':v==='PRO'?'bg-brand-600/20 text-brand-400':'bg-white/10 text-white/40'}`}>{v}</span>
  )},
  { key:'active', label:'Status', render:v=>(
    <span className={`badge ${v?'bg-green-500/20 text-green-400':'bg-red-500/20 text-red-400'}`}>{v?'Active':'Inactive'}</span>
  )},
  { key:'createdAt', label:'Created', render:v=><span className="text-white/40 text-xs">{formatDate(v)}</span> },
  { key:'actions',   label:'',        render:(_,r)=><TenantActions tenant={r} /> },
]

function TenantActions({ tenant }) {
  const dispatch = useDispatch()
  const [open, setOpen] = useState(false)
  if (!tenant.active) return null
  return (
    <>
      <button onClick={() => setOpen(true)} className="btn-danger text-xs px-2 py-1">Deactivate</button>
      <ConfirmDialog open={open} onClose={() => setOpen(false)} danger
        onConfirm={() => dispatch(deactivateTenant(tenant.id))}
        title="Deactivate Tenant"
        message={`Deactivate "${tenant.name}"? All users will lose access.`} />
    </>
  )
}

export default function TenantsPage() {
  const dispatch = useDispatch()
  const { tenants, loading, pagination } = useSelector(s => s.admin)
  const [page, setPage]         = useState(0)
  const [createOpen, setCreate] = useState(false)
  const [form, setForm]         = useState({ slug:'', name:'', plan:'FREE' })
  const [saving, setSaving]     = useState(false)

  useEffect(() => { dispatch(fetchTenants({ page, size: 20 })) }, [dispatch, page])

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!form.slug || !form.name) return
    setSaving(true)
    const res = await dispatch(createTenant(form))
    setSaving(false)
    if (createTenant.fulfilled.match(res)) { setCreate(false); setForm({ slug:'', name:'', plan:'FREE' }) }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-700 text-white">Tenants</h1>
          <p className="text-white/40 text-sm mt-1">{pagination.totalElements ?? 0} tenants</p>
        </div>
        <button onClick={() => setCreate(true)} className="btn-primary">
          <PlusIcon className="w-4 h-4" /> New Tenant
        </button>
      </div>

      <DataTable columns={COLUMNS} data={tenants} loading={loading} emptyMessage="No tenants" />
      <Pagination page={page} totalPages={pagination.totalPages||0} onPageChange={setPage} />

      <Modal open={createOpen} onClose={() => setCreate(false)} title="Create Tenant">
        <form onSubmit={handleCreate} className="space-y-4">
          <FormField label="Slug" required>
            <input type="text" placeholder="acme-corp" value={form.slug}
              onChange={e=>setForm(f=>({...f,slug:e.target.value.toLowerCase().replace(/\s/g,'-')}))}
              className="input font-mono" />
          </FormField>
          <FormField label="Name" required>
            <input type="text" placeholder="ACME Corporation" value={form.name}
              onChange={e=>setForm(f=>({...f,name:e.target.value}))} className="input" />
          </FormField>
          <FormField label="Plan">
            <Select value={form.plan} onChange={v=>setForm(f=>({...f,plan:v}))} options={PLAN_OPTS} placeholder="" />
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
