import { useEffect, useRef, useState } from 'react'
import { attachmentApi } from '@/api/attachmentApi'
import { formatFileSize, formatRelativeTime } from '@/hooks/useFormatters'
import {
  PaperClipIcon, ArrowDownTrayIcon, TrashIcon,
  CloudArrowUpIcon,
} from '@heroicons/react/24/outline'
import toast from 'react-hot-toast'

const ALLOWED_TYPES = [
  'image/jpeg', 'image/png', 'image/gif', 'image/webp',
  'application/pdf', 'text/plain', 'text/csv',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/zip',
]
const MAX_SIZE = 10 * 1024 * 1024 // 10 MB

function FileIcon({ contentType }) {
  const isImage = contentType?.startsWith('image/')
  const isPDF   = contentType === 'application/pdf'
  return (
    <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 text-xs font-bold
      ${isImage ? 'bg-purple-500/20 text-purple-400' : isPDF ? 'bg-red-500/20 text-red-400' : 'bg-white/10 text-white/40'}`}>
      {isImage ? '🖼' : isPDF ? 'PDF' : <PaperClipIcon className="w-4 h-4" />}
    </div>
  )
}

export default function AttachmentPanel({ issueId }) {
  const inputRef                = useRef(null)
  const [attachments, setAttachments] = useState([])
  const [uploading, setUploading]     = useState(false)
  const [dragging, setDragging]       = useState(false)
  const [loading, setLoading]         = useState(true)

  // Load
  useEffect(() => {
    if (!issueId) return
    setLoading(true)
    attachmentApi.list(issueId)
      .then(r => setAttachments(r.data))
      .catch(() => toast.error('Failed to load attachments'))
      .finally(() => setLoading(false))
  }, [issueId])

  const validateFile = (file) => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error(`File type not allowed: ${file.type}`)
      return false
    }
    if (file.size > MAX_SIZE) {
      toast.error(`File too large (max 10 MB): ${file.name}`)
      return false
    }
    return true
  }

  const uploadFile = async (file) => {
    if (!validateFile(file)) return
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const { data } = await attachmentApi.upload(issueId, formData)
      setAttachments(prev => [...prev, data])
      toast.success(`Uploaded: ${file.name}`)
    } catch {
      toast.error(`Upload failed: ${file.name}`)
    } finally {
      setUploading(false)
    }
  }

  const handleFiles = (files) => {
    Array.from(files).forEach(uploadFile)
  }

  const handleInputChange = (e) => handleFiles(e.target.files)

  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    handleFiles(e.dataTransfer.files)
  }

  const handleDownload = async (attachment) => {
    try {
      const { data: url } = await attachmentApi.downloadUrl(attachment.id)
      window.open(url, '_blank')
    } catch {
      toast.error('Could not generate download link')
    }
  }

  const handleDelete = async (attachment) => {
    try {
      await attachmentApi.delete(attachment.id)
      setAttachments(prev => prev.filter(a => a.id !== attachment.id))
      toast.success('Attachment deleted')
    } catch {
      toast.error('Delete failed')
    }
  }

  return (
    <div className="space-y-3">
      {/* Drop zone */}
      <div
        onDragOver={e => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-200
          ${dragging
            ? 'border-brand-500 bg-brand-600/10'
            : 'border-white/10 hover:border-white/20 hover:bg-white/3'
          }`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          className="hidden"
          onChange={handleInputChange}
          accept={ALLOWED_TYPES.join(',')}
        />
        {uploading ? (
          <div className="flex flex-col items-center gap-2">
            <div className="w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-white/40">Uploading…</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <CloudArrowUpIcon className={`w-8 h-8 ${dragging ? 'text-brand-400' : 'text-white/20'}`} />
            <p className="text-xs text-white/40">
              Drop files here or <span className="text-brand-400">browse</span>
            </p>
            <p className="text-[10px] text-white/20">Max 10 MB · Images, PDF, Office, ZIP</p>
          </div>
        )}
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-2">
          {[1, 2].map(i => (
            <div key={i} className="flex items-center gap-3 p-3 rounded-lg">
              <div className="skeleton w-9 h-9 rounded-lg" />
              <div className="flex-1 space-y-1.5">
                <div className="skeleton h-3 w-40" />
                <div className="skeleton h-2.5 w-24" />
              </div>
            </div>
          ))}
        </div>
      ) : attachments.length === 0 ? (
        <p className="text-center text-xs text-white/20 py-2">No attachments yet</p>
      ) : (
        <div className="space-y-1.5">
          {attachments.map(att => (
            <div key={att.id}
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/4 transition-colors group">
              <FileIcon contentType={att.contentType} />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white/80 truncate">{att.originalName}</p>
                <p className="text-[10px] text-white/30 mt-0.5">
                  {formatFileSize(att.fileSize)} · {formatRelativeTime(att.createdAt)}
                  {att.uploader && ` · ${att.uploader.fullName || att.uploader.username}`}
                </p>
              </div>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => handleDownload(att)}
                  className="p-1.5 text-white/40 hover:text-brand-400 transition-colors rounded-lg hover:bg-brand-600/10"
                  title="Download"
                >
                  <ArrowDownTrayIcon className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(att)}
                  className="p-1.5 text-white/40 hover:text-red-400 transition-colors rounded-lg hover:bg-red-500/10"
                  title="Delete"
                >
                  <TrashIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
