import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { useSelector } from 'react-redux'
import { commentApi } from '@/api/apis'
import { Avatar } from '@/components/common/index'
import { formatRelativeTime } from '@/hooks/useFormatters'
import { PencilIcon, TrashIcon } from '@heroicons/react/24/outline'

export default function CommentThread({ issueId, initialCount = 0, onCountChange }) {
  const { user } = useSelector(s => s.auth)
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(true)
  const [body, setBody] = useState('')
  const [replyTo, setReplyTo] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [editingBody, setEditingBody] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true
    setLoading(true)
    commentApi.list(issueId, { page: 0, size: 50 })
      .then(res => {
        if (!active) return
        setComments(res.data.content || [])
        onCountChange?.(res.data.totalElements ?? initialCount)
      })
      .catch(err => toast.error(err?.response?.data?.message || 'Unable to load comments'))
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [issueId])

  const submit = async (e) => {
    e.preventDefault()
    if (!body.trim()) return
    setSaving(true)
    try {
      const res = await commentApi.create(issueId, {
        body: body.trim(),
        bodyFormat: 'MARKDOWN',
        parentId: replyTo?.id,
      })
      if (replyTo) {
        setComments(items => items.map(item => item.id === replyTo.id
          ? { ...item, replies: [...(item.replies || []), res.data] }
          : item))
      } else {
        setComments(items => [...items, res.data])
      }
      setBody('')
      setReplyTo(null)
      onCountChange?.(countComments([...comments, res.data]))
      toast.success(replyTo ? 'Reply added' : 'Comment added')
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to save comment')
    } finally {
      setSaving(false)
    }
  }

  const saveEdit = async (comment) => {
    if (!editingBody.trim()) return
    setSaving(true)
    try {
      const res = await commentApi.update(comment.id, { body: editingBody.trim() })
      setComments(items => replaceComment(items, res.data))
      setEditingId(null)
      setEditingBody('')
      toast.success('Comment updated')
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to update comment')
    } finally {
      setSaving(false)
    }
  }

  const remove = async (comment) => {
    if (!window.confirm('Delete this comment?')) return
    try {
      await commentApi.delete(comment.id)
      setComments(items => removeComment(items, comment.id))
      toast.success('Comment deleted')
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to delete comment')
    }
  }

  return (
    <div className="space-y-4">
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-16 rounded-lg" />)}
        </div>
      ) : comments.length === 0 ? (
        <p className="text-white/20 text-sm italic">No comments yet.</p>
      ) : (
        <div className="space-y-4">
          {comments.map(comment => (
            <CommentItem
              key={comment.id}
              comment={comment}
              currentUserId={user?.id}
              editingId={editingId}
              editingBody={editingBody}
              saving={saving}
              onReply={setReplyTo}
              onEdit={(item) => { setEditingId(item.id); setEditingBody(item.body) }}
              onEditBody={setEditingBody}
              onSaveEdit={saveEdit}
              onCancelEdit={() => { setEditingId(null); setEditingBody('') }}
              onDelete={remove}
            />
          ))}
        </div>
      )}

      <form onSubmit={submit} className="space-y-3 pt-2">
        {replyTo && (
          <div className="flex items-center justify-between rounded-lg border border-white/8 bg-white/3 px-3 py-2 text-xs text-white/50">
            <span>Replying to {replyTo.author?.fullName || replyTo.author?.username}</span>
            <button type="button" onClick={() => setReplyTo(null)} className="text-white/35 hover:text-white">Cancel</button>
          </div>
        )}
        <textarea
          rows={3}
          value={body}
          onChange={e => setBody(e.target.value)}
          placeholder="Add a comment..."
          className="input resize-none text-sm"
        />
        <div className="flex justify-end">
          <button type="submit" disabled={saving || !body.trim()} className="btn-primary">
            {saving ? 'Saving...' : replyTo ? 'Reply' : 'Comment'}
          </button>
        </div>
      </form>
    </div>
  )
}

function CommentItem({ comment, currentUserId, editingId, editingBody, saving, onReply, onEdit, onEditBody, onSaveEdit, onCancelEdit, onDelete }) {
  const canEdit = currentUserId && currentUserId === comment.author?.id
  const isEditing = editingId === comment.id

  return (
    <div className="space-y-3">
      <div className="flex gap-3">
        <Avatar user={comment.author} size="sm" />
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium text-white/80">{comment.author?.fullName || comment.author?.username}</span>
            <span className="text-xs text-white/25">{formatRelativeTime(comment.createdAt)}</span>
            {comment.edited && <span className="text-[10px] text-white/25">edited</span>}
          </div>

          {isEditing ? (
            <div className="space-y-2 mt-2">
              <textarea rows={3} value={editingBody} onChange={e => onEditBody(e.target.value)} className="input resize-none text-sm" />
              <div className="flex gap-2">
                <button type="button" onClick={() => onSaveEdit(comment)} disabled={saving} className="btn-primary text-xs">Save</button>
                <button type="button" onClick={onCancelEdit} className="btn-secondary text-xs">Cancel</button>
              </div>
            </div>
          ) : (
            <p className="mt-1 text-sm leading-relaxed text-white/65 whitespace-pre-wrap">{comment.body}</p>
          )}

          {!isEditing && (
            <div className="mt-2 flex items-center gap-3">
              <button type="button" onClick={() => onReply(comment)} className="text-xs text-brand-400 hover:text-brand-300">Reply</button>
              {canEdit && (
                <>
                  <button type="button" onClick={() => onEdit(comment)} className="text-xs text-white/35 hover:text-white flex items-center gap-1">
                    <PencilIcon className="w-3 h-3" /> Edit
                  </button>
                  <button type="button" onClick={() => onDelete(comment)} className="text-xs text-red-400/70 hover:text-red-300 flex items-center gap-1">
                    <TrashIcon className="w-3 h-3" /> Delete
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {comment.replies?.length > 0 && (
        <div className="ml-9 border-l border-white/8 pl-4 space-y-4">
          {comment.replies.map(reply => (
            <CommentItem
              key={reply.id}
              comment={reply}
              currentUserId={currentUserId}
              editingId={editingId}
              editingBody={editingBody}
              saving={saving}
              onReply={onReply}
              onEdit={onEdit}
              onEditBody={onEditBody}
              onSaveEdit={onSaveEdit}
              onCancelEdit={onCancelEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function replaceComment(items, updated) {
  return items.map(item => {
    if (item.id === updated.id) return { ...updated, replies: item.replies || [] }
    return { ...item, replies: replaceComment(item.replies || [], updated) }
  })
}

function removeComment(items, id) {
  return items
    .filter(item => item.id !== id)
    .map(item => ({ ...item, replies: removeComment(item.replies || [], id) }))
}

function countComments(items) {
  return items.reduce((sum, item) => sum + 1 + countComments(item.replies || []), 0)
}
