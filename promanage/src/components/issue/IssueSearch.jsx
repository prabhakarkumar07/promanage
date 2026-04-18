import { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { searchIssues } from '@/store/slices/issueSlice'
import { MagnifyingGlassIcon, XMarkIcon } from '@heroicons/react/24/outline'
import { TypeBadge, PriorityBadge } from '@/components/common/index'
import { useDebounce } from '@/hooks/index'

export default function IssueSearch({ projectId, placeholder = 'Search issues…', className = '' }) {
  const dispatch = useDispatch()
  const { searchResults } = useSelector(s => s.issue)
  const [query, setQuery]   = useState('')
  const [open, setOpen]     = useState(false)
  const [focused, setFocus] = useState(false)
  const wrapperRef = useRef(null)
  const debouncedQuery = useDebounce(query, 350)

  // Trigger search
  useEffect(() => {
    if (debouncedQuery.trim().length >= 2) {
      dispatch(searchIssues({ q: debouncedQuery, projectId, page: 0, size: 8 }))
      setOpen(true)
    } else {
      setOpen(false)
    }
  }, [debouncedQuery, dispatch, projectId])

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false)
        setFocus(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const clear = () => { setQuery(''); setOpen(false) }

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
      {/* Input */}
      <div className={`relative transition-all duration-200 ${focused ? 'ring-2 ring-brand-500/40 rounded-lg' : ''}`}>
        <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onFocus={() => { setFocus(true); if (searchResults.length && query.length >= 2) setOpen(true) }}
          placeholder={placeholder}
          className="input pl-9 pr-8 h-9 text-sm"
        />
        {query && (
          <button onClick={clear}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
            <XMarkIcon className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Results dropdown */}
      {open && (
        <div className="absolute top-full mt-2 left-0 right-0 card shadow-2xl z-40 overflow-hidden animate-slide-up">
          {searchResults.length === 0 ? (
            <div className="px-4 py-6 text-center">
              <p className="text-sm text-white/30">No issues found for {"\"" + query + "\""}</p>
            </div>
          ) : (
            <>
              <div className="px-3 py-2 border-b border-white/6">
                <p className="text-[10px] text-white/25 uppercase tracking-wider">
                  {searchResults.length} result{searchResults.length !== 1 ? 's' : ''}
                </p>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-white/5">
                {searchResults.map(issue => (
                  <Link
                    key={issue.id}
                    to={`/issues/${issue.id}`}
                    onClick={() => { setOpen(false); clear() }}
                    className="flex items-start gap-3 px-4 py-3 hover:bg-white/5 transition-colors"
                  >
                    <div className="flex-shrink-0 pt-0.5">
                      <TypeBadge type={issue.type} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="font-mono text-[10px] text-brand-400">{issue.key}</span>
                        <PriorityBadge priority={issue.priority} />
                      </div>
                      <p className="text-sm text-white/80 truncate">{issue.title}</p>
                      {issue.status && (
                        <p className="text-[10px] text-white/30 mt-0.5">{issue.status.name}</p>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
              <div className="px-4 py-2 border-t border-white/6">
                <p className="text-[10px] text-white/20">Press Enter for full search</p>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
