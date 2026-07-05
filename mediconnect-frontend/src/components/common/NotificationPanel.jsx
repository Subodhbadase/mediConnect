import { useEffect, useState, useRef } from 'react'
import { notificationService } from '../../services/api'
import { timeAgo, capitalize } from '../../utils/helpers'
import { Bell, Check, CheckCheck, X } from 'lucide-react'
import { LoadingSpinner } from '../ui/index'

const ICON_MAP = {
  appointment_booked: '📅',
  appointment_confirmed: '✅',
  appointment_cancelled: '❌',
  appointment_reminder: '⏰',
  payment_success: '💳',
  prescription_ready: '💊',
  doctor_approved: '🏥',
  new_message: '💬',
  general: '🔔',
}

export default function NotificationPanel({ onClose, onRead }) {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const ref = useRef(null)

  useEffect(() => {
    notificationService.getAll({ limit: 20 })
      .then(r => setNotifications(r.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) onClose() }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [onClose])

  const markAllRead = async () => {
    await notificationService.markAllRead()
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })))
    onRead?.()
  }

  const markOne = async (id) => {
    await notificationService.markRead(id)
    setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n))
  }

  const unread = notifications.filter(n => !n.isRead).length

  return (
    <div ref={ref} className="absolute right-0 top-full mt-2 w-80 card shadow-xl z-50 animate-slide-up overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Bell size={16} className="text-teal-600" />
          <span className="font-semibold text-sm text-slate-800 dark:text-slate-200">Notifications</span>
          {unread > 0 && <span className="badge-teal">{unread}</span>}
        </div>
        <div className="flex items-center gap-1">
          {unread > 0 && (
            <button onClick={markAllRead} title="Mark all read" className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
              <CheckCheck size={14} className="text-teal-600" />
            </button>
          )}
          <button onClick={onClose} className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
            <X size={14} className="text-slate-500" />
          </button>
        </div>
      </div>

      <div className="max-h-80 overflow-y-auto">
        {loading ? (
          <div className="flex justify-center py-8"><LoadingSpinner /></div>
        ) : notifications.length === 0 ? (
          <div className="text-center py-10 text-slate-400 text-sm">No notifications yet</div>
        ) : (
          notifications.map(n => (
            <div key={n._id}
              className={`flex gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer border-b border-slate-50 dark:border-slate-800/50 last:border-0 ${!n.isRead ? 'bg-teal-50/50 dark:bg-teal-950/20' : ''}`}
              onClick={() => markOne(n._id)}
            >
              <span className="text-xl flex-shrink-0 mt-0.5">{ICON_MAP[n.type] || '🔔'}</span>
              <div className="flex-1 min-w-0">
                <p className={`text-sm leading-snug ${!n.isRead ? 'font-semibold text-slate-800 dark:text-slate-200' : 'text-slate-600 dark:text-slate-400'}`}>
                  {n.title}
                </p>
                <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">{n.message}</p>
                <p className="text-[10px] text-slate-300 dark:text-slate-600 mt-1">{timeAgo(n.createdAt)}</p>
              </div>
              {!n.isRead && <div className="w-2 h-2 rounded-full bg-teal-500 mt-1.5 flex-shrink-0" />}
            </div>
          ))
        )}
      </div>
    </div>
  )
}
