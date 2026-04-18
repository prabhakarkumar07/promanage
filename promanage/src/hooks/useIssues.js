// src/hooks/useIssues.js
import { useCallback, useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchIssues, searchIssues, setFilters, clearFilters } from '@/store/slices/issueSlice'
import { fetchProjects, fetchProjectById } from '@/store/slices/projectSlice'
import { fetchNotifications, fetchUnreadCount, markAllRead } from '@/store/slices/notificationSlice'
import { useDebounce } from './index'

export function useIssues({ projectId, autoLoad = true } = {}) {
  const dispatch = useDispatch()
  const { issues, selectedIssue, filters, pagination, loading, error } = useSelector(s => s.issue)
  const [page, setPage] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')
  const debouncedSearch = useDebounce(searchQuery, 400)

  const load = useCallback(() => {
    if (debouncedSearch.trim().length >= 2) {
      dispatch(searchIssues({ q: debouncedSearch, projectId, page, size: 20 }))
    } else {
      dispatch(fetchIssues({ projectId, page, size: 20, ...filters }))
    }
  }, [dispatch, projectId, page, filters, debouncedSearch])

  useEffect(() => {
    if (autoLoad) load()
  }, [load, autoLoad])

  const applyFilter  = (key, value) => { dispatch(setFilters({ [key]: value })); setPage(0) }
  const resetFilters = () => { dispatch(clearFilters()); setPage(0) }
  const changePage   = (p) => setPage(p)

  return {
    issues, selectedIssue, filters, pagination, loading, error,
    page, searchQuery,
    setSearchQuery, applyFilter, resetFilters, changePage, reload: load,
  }
}

// src/hooks/useProjects.js

export function useProjects({ autoLoad = true } = {}) {
  const dispatch = useDispatch()
  const { projectList, selectedProject, members, pagination, loading, error } = useSelector(s => s.project)
  const [page, setPage]       = useState(0)
  const [search, setSearch]   = useState('')
  const [myProjects, setMy]   = useState(false)
  const dSearch = useDebounce(search, 400)

  const load = useCallback(() => {
    dispatch(fetchProjects({ page, size: 20, search: dSearch || undefined, myProjects }))
  }, [dispatch, page, dSearch, myProjects])

  useEffect(() => {
    if (autoLoad) load()
  }, [load, autoLoad])

  useEffect(() => { setPage(0) }, [dSearch, myProjects])

  const loadProject = (id) => dispatch(fetchProjectById(id))

  return {
    projectList, selectedProject, members, pagination, loading, error,
    page, search, myProjects,
    setSearch, setMyProjects: setMy, changePage: setPage, loadProject, reload: load,
  }
}

// src/hooks/useNotifications.js

export function useNotifications({ pollInterval = 30000 } = {}) {
  const dispatch = useDispatch()
  const { notifications, unreadCount, loading } = useSelector(s => s.notification)

  useEffect(() => {
    dispatch(fetchUnreadCount())
    const id = setInterval(() => dispatch(fetchUnreadCount()), pollInterval)
    return () => clearInterval(id)
  }, [dispatch, pollInterval])

  const loadAll     = (params) => dispatch(fetchNotifications(params))
  const markRead    = ()       => dispatch(markAllRead())

  return { notifications, unreadCount, loading, loadAll, markRead }
}
