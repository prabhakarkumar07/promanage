import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-surface-900 flex items-center justify-center p-6">
      <div className="text-center animate-fade-in">
        <p className="font-mono text-8xl font-bold text-white/5 mb-4 select-none">404</p>
        <h1 className="font-display text-2xl font-700 text-white mb-2">Page not found</h1>
        <p className="text-white/40 text-sm mb-8">The page you&apos;re looking for doesn&apos;t exist.</p>
        <Link to="/dashboard" className="btn-primary">← Back to Dashboard</Link>
      </div>
    </div>
  )
}
