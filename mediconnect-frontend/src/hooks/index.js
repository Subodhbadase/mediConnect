import { useState, useEffect, useCallback, useRef } from 'react'
import { getErrorMessage } from '../utils/helpers'
import toast from 'react-hot-toast'

// ─── useAsync ────────────────────────────────────────────────
export const useAsync = (asyncFn, immediate = false, deps = []) => {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(immediate)
  const [error, setError] = useState(null)

  const execute = useCallback(async (...args) => {
    setLoading(true); setError(null)
    try {
      const res = await asyncFn(...args)
      const result = res?.data?.data ?? res?.data ?? res
      setData(result)
      return result
    } catch (err) {
      const msg = getErrorMessage(err)
      setError(msg)
      throw err
    } finally {
      setLoading(false)
    }
  }, deps)

  useEffect(() => { if (immediate) execute() }, [immediate])

  return { data, loading, error, execute, setData }
}

// ─── usePagination ───────────────────────────────────────────
export const usePagination = (fetchFn, params = {}) => {
  const [data, setData] = useState([])
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 })
  const [loading, setLoading] = useState(false)

  const fetch = useCallback(async (page = 1) => {
    setLoading(true)
    try {
      const { data: res } = await fetchFn({ ...params, page })
      setData(res.data || [])
      if (res.pagination) setPagination(res.pagination)
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [JSON.stringify(params)])

  useEffect(() => { fetch(1) }, [fetch])

  return { data, pagination, loading, refetch: fetch, setData }
}

// ─── useDebounce ────────────────────────────────────────────
export const useDebounce = (value, delay = 400) => {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(t)
  }, [value, delay])
  return debounced
}

// ─── useLocalStorage ────────────────────────────────────────
export const useLocalStorage = (key, initial) => {
  const [value, setValue] = useState(() => {
    try { const item = localStorage.getItem(key); return item ? JSON.parse(item) : initial }
    catch { return initial }
  })
  const set = (v) => {
    try { const toStore = v instanceof Function ? v(value) : v; setValue(toStore); localStorage.setItem(key, JSON.stringify(toStore)) }
    catch {}
  }
  return [value, set]
}

// ─── useOutsideClick ────────────────────────────────────────
export const useOutsideClick = (callback) => {
  const ref = useRef(null)
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) callback() }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [callback])
  return ref
}

// ─── useMediaQuery ──────────────────────────────────────────
export const useMediaQuery = (query) => {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const handler = (e) => setMatches(e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [query])
  return matches
}

// ─── useNotifications ───────────────────────────────────────
export const useNotifications = (socket) => {
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    if (!socket) return
    const handler = (notification) => {
      setNotifications(prev => [notification, ...prev])
      setUnreadCount(c => c + 1)
      toast(notification.title, { icon: '🔔' })
    }
    socket.on('notification', handler)
    return () => socket.off('notification', handler)
  }, [socket])

  return { notifications, unreadCount, setNotifications, setUnreadCount }
}
