// ─── DataTable ────────────────────────────────────────────────────────────────
// Usage:
//   <DataTable
//     columns={[{ key:'name', label:'Name', render:(v,row)=><span>{v}</span> }]}
//     data={rows}
//     loading={false}
//     emptyMessage="No records found"
//   />
import { ChevronUpDownIcon } from '@heroicons/react/24/outline'

export function DataTable({ columns = [], data = [], loading = false, emptyMessage = 'No data' }) {
  if (loading) return <TableSkeleton cols={columns.length} />

  return (
    <div className="overflow-x-auto rounded-xl border border-white/8">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-white/3 border-b border-white/8">
            {columns.map(col => (
              <th
                key={col.key}
                className="px-4 py-3 text-left text-xs font-semibold text-white/40 uppercase tracking-wider whitespace-nowrap"
              >
                <div className="flex items-center gap-1">
                  {col.label}
                  {col.sortable && <ChevronUpDownIcon className="w-3 h-3 text-white/20" />}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-12 text-center text-white/30 text-sm">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, i) => (
              <tr key={row.id || i} className="table-row">
                {columns.map(col => (
                  <td key={col.key} className="px-4 py-3 text-white/80">
                    {col.render ? col.render(row[col.key], row) : row[col.key] ?? '—'}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}

function TableSkeleton({ cols }) {
  return (
    <div className="rounded-xl border border-white/8 overflow-hidden">
      <div className="bg-white/3 border-b border-white/8 px-4 py-3 flex gap-6">
        {Array.from({ length: cols }).map((_, i) => (
          <div key={i} className="skeleton h-3 w-20" />
        ))}
      </div>
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="border-b border-white/5 px-4 py-3.5 flex gap-6">
          {Array.from({ length: cols }).map((_, j) => (
            <div key={j} className="skeleton h-3.5 w-24" />
          ))}
        </div>
      ))}
    </div>
  )
}

// ─── Modal ────────────────────────────────────────────────────────────────────
import { XMarkIcon } from '@heroicons/react/24/outline'
import { useEffect } from 'react'

export function Modal({ open, onClose, title, children, size = 'md' }) {
  const sizes = { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-lg', xl: 'max-w-2xl' }

  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden'
    else document.body.style.overflow = ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className={`relative card w-full ${sizes[size]} animate-slide-up shadow-2xl`}>
        <div className="flex items-center justify-between p-5 border-b border-white/8">
          <h2 className="font-display font-semibold text-white">{title}</h2>
          <button onClick={onClose} className="text-white/40 hover:text-white transition-colors">
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}

// ─── ConfirmDialog ────────────────────────────────────────────────────────────
export function ConfirmDialog({ open, onClose, onConfirm, title, message, danger = false }) {
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm">
      <p className="text-white/60 text-sm mb-6">{message}</p>
      <div className="flex justify-end gap-3">
        <button onClick={onClose} className="btn-secondary">Cancel</button>
        <button
          onClick={() => { onConfirm(); onClose() }}
          className={danger ? 'btn-danger' : 'btn-primary'}
        >
          Confirm
        </button>
      </div>
    </Modal>
  )
}

// ─── Badge ────────────────────────────────────────────────────────────────────
const PRIORITY_COLORS = {
  CRITICAL: 'bg-red-500/20 text-red-400 border border-red-500/20',
  HIGH:     'bg-orange-500/20 text-orange-400 border border-orange-500/20',
  MEDIUM:   'bg-yellow-500/20 text-yellow-400 border border-yellow-500/20',
  LOW:      'bg-green-500/20 text-green-400 border border-green-500/20',
  NONE:     'bg-white/10 text-white/40',
}
const TYPE_COLORS = {
  BUG:      'bg-red-500/20 text-red-400',
  STORY:    'bg-purple-500/20 text-purple-400',
  TASK:     'bg-blue-500/20 text-blue-400',
  EPIC:     'bg-indigo-500/20 text-indigo-400',
  SUB_TASK: 'bg-cyan-500/20 text-cyan-400',
}

export function PriorityBadge({ priority }) {
  return (
    <span className={`badge ${PRIORITY_COLORS[priority] || PRIORITY_COLORS.NONE}`}>
      {priority}
    </span>
  )
}

export function TypeBadge({ type }) {
  return (
    <span className={`badge ${TYPE_COLORS[type] || 'bg-white/10 text-white/40'}`}>
      {type}
    </span>
  )
}

export function StatusBadge({ status }) {
  const cat = status?.category
  const color = cat === 'DONE' ? 'bg-green-500/20 text-green-400'
    : cat === 'IN_PROGRESS' ? 'bg-blue-500/20 text-blue-400'
    : 'bg-white/10 text-white/40'
  return (
    <span className={`badge ${color}`} style={{ borderLeft: `2px solid ${status?.color || '#555'}` }}>
      {status?.name || 'No Status'}
    </span>
  )
}

// ─── Pagination ───────────────────────────────────────────────────────────────
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline'

export function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null
  return (
    <div className="flex items-center justify-between pt-4">
      <p className="text-xs text-white/30">
        Page {page + 1} of {totalPages}
      </p>
      <div className="flex items-center gap-1">
        <button
          disabled={page === 0}
          onClick={() => onPageChange(page - 1)}
          className="btn-ghost px-2 py-1.5 disabled:opacity-30"
        >
          <ChevronLeftIcon className="w-4 h-4" />
        </button>
        {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => (
            <button
              key={i}
              onClick={() => onPageChange(i)}
              className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors
                ${i === page ? 'bg-brand-600 text-white' : 'text-white/50 hover:text-white hover:bg-white/8'}`}
            >
              {i + 1}
            </button>
        ))}
        <button
          disabled={page >= totalPages - 1}
          onClick={() => onPageChange(page + 1)}
          className="btn-ghost px-2 py-1.5 disabled:opacity-30"
        >
          <ChevronRightIcon className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}

// ─── EmptyState ───────────────────────────────────────────────────────────────
export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      {Icon && <Icon className="w-12 h-12 text-white/15 mb-4" />}
      <h3 className="font-display font-semibold text-white/60 text-lg">{title}</h3>
      {description && <p className="text-white/30 text-sm mt-1 max-w-xs">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

// ─── Skeleton variants ────────────────────────────────────────────────────────
export function CardSkeleton() {
  return (
    <div className="card p-5 space-y-4">
      <div className="flex items-center gap-3">
        <div className="skeleton w-10 h-10 rounded-lg" />
        <div className="space-y-2 flex-1">
          <div className="skeleton h-4 w-1/2" />
          <div className="skeleton h-3 w-1/3" />
        </div>
      </div>
      <div className="space-y-2">
        <div className="skeleton h-3 w-full" />
        <div className="skeleton h-3 w-4/5" />
      </div>
    </div>
  )
}

// ─── FormField ────────────────────────────────────────────────────────────────
export function FormField({ label, error, children, required }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-xs font-semibold text-white/60 uppercase tracking-wider">
          {label}{required && <span className="text-red-400 ml-1">*</span>}
        </label>
      )}
      {children}
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  )
}

// ─── Select ───────────────────────────────────────────────────────────────────
export function Select({ value, onChange, options = [], placeholder = 'Select…', className = '' }) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      className={`input appearance-none cursor-pointer ${className}`}
    >
      {placeholder && <option value="">{placeholder}</option>}
      {options.map(opt => (
        <option key={opt.value} value={opt.value}>{opt.label}</option>
      ))}
    </select>
  )
}

// ─── Avatar ───────────────────────────────────────────────────────────────────
export function Avatar({ user, size = 'md' }) {
  const sizes = { sm: 'w-6 h-6 text-xs', md: 'w-8 h-8 text-sm', lg: 'w-10 h-10 text-base' }
  const initial = user?.fullName?.[0] || user?.username?.[0] || '?'
  return user?.avatarUrl ? (
    <img src={user.avatarUrl} alt={user.fullName} className={`${sizes[size]} rounded-full object-cover`} />
  ) : (
    <div className={`${sizes[size]} rounded-full bg-brand-600/30 border border-brand-500/30 flex items-center justify-center font-semibold text-brand-400`}>
      {initial}
    </div>
  )
}
