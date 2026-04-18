import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { fetchProjects } from '@/store/slices/projectSlice'
import { fetchIssues, fetchMyWork } from '@/store/slices/issueSlice'
import { fetchMe } from '@/store/store'
import {
  FolderIcon, BugAntIcon, ClockIcon, ExclamationTriangleIcon,
  PlusIcon, ArrowRightIcon,
} from '@heroicons/react/24/outline'
import { PriorityBadge, TypeBadge, CardSkeleton } from '@/components/common/index'
import { formatRelativeTime } from '@/hooks/useFormatters'

function StatCard({ icon: Icon, label, value, color, loading }) {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
          <Icon className="w-5 h-5" />
        </div>
        {loading && <div className="skeleton w-8 h-4" />}
      </div>
      <p className="font-display text-3xl font-700 text-white">
        {loading ? <span className="skeleton inline-block w-12 h-7" /> : value}
      </p>
      <p className="text-sm text-white/40 mt-1">{label}</p>
    </div>
  )
}

export default function DashboardPage() {
  const dispatch = useDispatch()
  const { user }        = useSelector(s => s.auth)
  const { projectList, loading: projLoading }   = useSelector(s => s.project)
  const { issues, myWork, loading: issueLoading, myWorkLoading } = useSelector(s => s.issue)

  useEffect(() => {
    dispatch(fetchProjects({ page: 0, size: 6 }))
    dispatch(fetchIssues({ page: 0, size: 8 }))
    dispatch(fetchMyWork({ page: 0, size: 8, openOnly: true, sort: 'dueDate' }))
    dispatch(fetchMe())
  }, [dispatch])

  const overdueIssues = myWork.filter(i => i.dueDate && new Date(i.dueDate) < startOfToday()).length

  return (
    <div className="max-w-7xl mx-auto space-y-8">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-700 text-white">
            Good {getGreeting()}, {user?.fullName?.split(' ')[0] || user?.username} 👋
          </h1>
          <p className="text-white/40 text-sm mt-1">Here&apos;s what&apos;s happening today</p>
        </div>
        <Link to="/projects" className="btn-primary">
          <PlusIcon className="w-4 h-4" />
          New Project
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={FolderIcon}      label="Projects"       value={projectList.length}  color="bg-brand-600/20 text-brand-400"  loading={projLoading} />
        <StatCard icon={BugAntIcon}      label="My Open Work"   value={myWork.length}        color="bg-red-500/20 text-red-400"      loading={myWorkLoading} />
        <StatCard icon={ClockIcon}       label="In Progress"    value={issues.filter(i=>i.status?.category==='IN_PROGRESS').length}  color="bg-yellow-500/20 text-yellow-400" loading={issueLoading} />
        <StatCard icon={ExclamationTriangleIcon} label="Overdue" value={overdueIssues}       color="bg-orange-500/20 text-orange-400" loading={myWorkLoading} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">

        {/* My Work */}
        <div className="lg:col-span-2 card p-5">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display font-semibold text-white">My Work</h2>
            <Link to="/projects" className="text-xs text-brand-400 hover:text-brand-300 flex items-center gap-1">
              View all <ArrowRightIcon className="w-3 h-3" />
            </Link>
          </div>

          {myWorkLoading ? (
            <div className="space-y-3">
              {Array.from({length:4}).map((_,i)=>(
                <div key={i} className="flex gap-3 items-center">
                  <div className="skeleton h-3 w-16" />
                  <div className="skeleton h-3 flex-1" />
                  <div className="skeleton h-5 w-12 rounded" />
                </div>
              ))}
            </div>
          ) : myWork.length === 0 ? (
            <p className="text-white/30 text-sm text-center py-8">No assigned work right now</p>
          ) : (
            <div className="space-y-1">
              {myWork.slice(0, 8).map(issue => (
                <Link
                  key={issue.id}
                  to={`/issues/${issue.id}`}
                  className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-white/4 transition-colors group"
                >
                  <span className="font-mono text-xs text-brand-400 w-20 flex-shrink-0">{issue.key}</span>
                  <span className="text-sm text-white/70 group-hover:text-white transition-colors flex-1 truncate">{issue.title}</span>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <TypeBadge type={issue.type} />
                    <PriorityBadge priority={issue.priority} />
                  </div>
                  <span className="text-xs text-white/25 w-16 text-right flex-shrink-0">
                    {issue.dueDate ? formatDueLabel(issue.dueDate) : formatRelativeTime(issue.updatedAt)}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Projects sidebar */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display font-semibold text-white">Projects</h2>
            <Link to="/projects" className="text-xs text-brand-400 hover:text-brand-300 flex items-center gap-1">
              All <ArrowRightIcon className="w-3 h-3" />
            </Link>
          </div>

          {projLoading ? (
            <div className="space-y-3">
              {Array.from({length:4}).map((_,i) => <CardSkeleton key={i} />)}
            </div>
          ) : projectList.length === 0 ? (
            <div className="text-center py-8">
              <FolderIcon className="w-10 h-10 text-white/15 mx-auto mb-2" />
              <p className="text-white/30 text-sm">No projects yet</p>
              <Link to="/projects" className="btn-primary mt-3 text-xs">Create one</Link>
            </div>
          ) : (
            <div className="space-y-2">
              {projectList.slice(0, 6).map(p => (
                <Link
                  key={p.id}
                  to={`/projects/${p.id}`}
                  className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-white/4 transition-colors group"
                >
                  <div className="w-8 h-8 rounded-lg bg-brand-600/20 border border-brand-500/20 flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-bold text-brand-400">{p.key[0]}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white/80 group-hover:text-white truncate">{p.name}</p>
                    <p className="text-xs text-white/30">{p.key} · {p.memberCount} members</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'morning'
  if (h < 17) return 'afternoon'
  return 'evening'
}

function startOfToday() {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}

function formatDueLabel(dateString) {
  const due = new Date(dateString)
  return due < startOfToday() ? 'Overdue' : formatRelativeTime(dateString)
}
