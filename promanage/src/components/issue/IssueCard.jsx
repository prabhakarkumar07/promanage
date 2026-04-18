import { Link } from 'react-router-dom'
import { PriorityBadge, TypeBadge, Avatar } from '@/components/common/index'
import { formatRelativeTime } from '@/hooks/useFormatters'
import { ChatBubbleLeftIcon, PaperClipIcon } from '@heroicons/react/24/outline'

export default function IssueCard({ issue }) {
  return (
    <Link to={`/issues/${issue.id}`} className="block">
      <div className="card p-4 hover:border-brand-500/30 hover:shadow-glow transition-all duration-200 cursor-pointer group">
        {/* Type + Key */}
        <div className="flex items-center gap-2 mb-2.5">
          <TypeBadge type={issue.type} />
          <span className="font-mono text-[10px] text-brand-400/70">{issue.key}</span>
          <div className="ml-auto">
            <PriorityBadge priority={issue.priority} />
          </div>
        </div>

        {/* Title */}
        <p className="text-sm font-medium text-white/80 group-hover:text-white transition-colors leading-snug line-clamp-2 mb-3">
          {issue.title}
        </p>

        {/* Labels */}
        {issue.labels?.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {issue.labels.map(l => (
              <span key={l.id}
                className="badge text-[10px] bg-white/5 text-white/40"
                style={{ borderLeft: `2px solid ${l.color || '#555'}` }}>
                {l.name}
              </span>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 text-[10px] text-white/25">
            {issue.commentCount > 0 && (
              <span className="flex items-center gap-1">
                <ChatBubbleLeftIcon className="w-3 h-3" />
                {issue.commentCount}
              </span>
            )}
            {issue.attachmentCount > 0 && (
              <span className="flex items-center gap-1">
                <PaperClipIcon className="w-3 h-3" />
                {issue.attachmentCount}
              </span>
            )}
            <span>{formatRelativeTime(issue.updatedAt)}</span>
          </div>

          {issue.assignee && (
            <Avatar user={issue.assignee} size="sm" />
          )}
        </div>
      </div>
    </Link>
  )
}
