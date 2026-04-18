import { useDispatch, useSelector } from 'react-redux'
import { setFilters, clearFilters } from '@/store/slices/issueSlice'
import { Select } from '@/components/common/index'
import { AdjustmentsHorizontalIcon, XMarkIcon } from '@heroicons/react/24/outline'

const TYPE_OPTS = [
  { value: 'EPIC',     label: '🟣 Epic'     },
  { value: 'STORY',    label: '📖 Story'    },
  { value: 'TASK',     label: '✅ Task'     },
  { value: 'BUG',      label: '🐛 Bug'      },
  { value: 'SUB_TASK', label: '↳ Sub-task'  },
]

const PRIORITY_OPTS = [
  { value: 'CRITICAL', label: '🔴 Critical' },
  { value: 'HIGH',     label: '🟠 High'     },
  { value: 'MEDIUM',   label: '🟡 Medium'   },
  { value: 'LOW',      label: '🟢 Low'      },
  { value: 'NONE',     label: '⬜ None'     },
]

export default function IssueFilters({ onReset }) {
  const dispatch = useDispatch()
  const { filters } = useSelector(s => s.issue)

  const hasActiveFilters = Object.values(filters).some(v => v !== '')

  const set = (key, value) => dispatch(setFilters({ [key]: value }))

  const reset = () => {
    dispatch(clearFilters())
    onReset?.()
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex items-center gap-1.5 text-white/30 text-xs">
        <AdjustmentsHorizontalIcon className="w-3.5 h-3.5" />
        <span>Filter</span>
      </div>

      <Select
        value={filters.type}
        onChange={v => set('type', v)}
        options={TYPE_OPTS}
        placeholder="All Types"
        className="h-8 text-xs w-36"
      />

      <Select
        value={filters.priority}
        onChange={v => set('priority', v)}
        options={PRIORITY_OPTS}
        placeholder="All Priorities"
        className="h-8 text-xs w-40"
      />

      {hasActiveFilters && (
        <button
          onClick={reset}
          className="flex items-center gap-1.5 text-xs text-red-400 hover:text-red-300 transition-colors
                     px-2.5 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/15 border border-red-500/20"
        >
          <XMarkIcon className="w-3.5 h-3.5" />
          Clear filters
        </button>
      )}
    </div>
  )
}
