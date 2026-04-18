// src/hooks/useDebounce.js
import { useState, useEffect, useCallback } from 'react'

export function useDebounce(value, delay = 400) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return debounced
}

// src/hooks/useAuth.js
import { useSelector } from 'react-redux'

export function useAuth() {
  const { user, isAuth, loading } = useSelector(s => s.auth)
  const isAdmin = user?.roles?.some(r => ['ADMIN', 'SUPERADMIN'].includes(r.name))
  return { user, isAuth, loading, isAdmin }
}

// src/hooks/usePagination.js

export function usePagination(defaultSize = 20) {
  const [page, setPage] = useState(0)
  const [size]          = useState(defaultSize)

  const reset = useCallback(() => setPage(0), [])

  return { page, size, setPage, reset }
}
