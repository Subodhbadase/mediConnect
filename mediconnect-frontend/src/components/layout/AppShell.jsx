import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { initSocket, disconnectSocket, getSocket } from '../../services/socket'
import { notificationService } from '../../services/api'
import { getInitials, formatCurrency } from '../../utils/helpers'
import {
  LayoutDashboard, Calendar, Search, User, CreditCard, Brain,
  FileText, Clock, Users, BarChart3, Settings, LogOut, Bell,
  Sun, Moon, Menu, X, Stethoscope, ChevronRight, Shield
} from 'lucide-react'
import NotificationPanel from '../common/NotificationPanel'
import toast from 'react-hot-toast'

const NAV_CONFIG = {
  patient: [
    { to: '/patient', icon: LayoutDashboard, label: 'Dashboard', end: true },
    { to: '/patient/doctors', icon: Search, label: 'Find Doctors' },
    { to: '/patient/appointments', icon: Calendar, label: 'Appointments' },
    { to: '/patient/ai-chat', icon: Brain, label: 'AI Consultation' },
    { to: '/patient/prescriptions', icon: FileText, label: 'Prescriptions' },
    { to: '/patient/payments', icon: CreditCard, label: 'Payments' },
    { to: '/patient/profile', icon: User, label: 'Profile' },
  ],
  doctor: [
    { to: '/doctor', icon: LayoutDashboard, label: 'Dashboard', end: true },
    { to: '/doctor/appointments', icon: Calendar, label: 'Appointments' },
    { to: '/doctor/patients', icon: Users, label: 'My Patients' },
    { to: '/doctor/availability', icon: Clock, label: 'Availability' },
    { to: '/doctor/profile', icon: User, label: 'Profile' },
  ],
  admin: [
    { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', end: true },
    { to: '/admin/analytics', icon: BarChart3, label: 'Analytics' },
    { to: '/admin/users', icon: Users, label: 'Users' },
    { to: '/admin/doctors', icon: Stethoscope, label: 'Doctors' },
    { to: '/admin/appointments', icon: Calendar, label: 'Appointments' },
    { to: '/admin/payments', icon: CreditCard, label: 'Payments' },
  ],
}

export default function AppShell({ role }) {
  const { user, logout } = useAuth()
  const { dark, toggle } = useTheme()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)
  const [socket, setSocket] = useState(null)

 useEffect(() => {
  const token = localStorage.getItem('accessToken')
  if (!token) return

  let s = null

  try {
    s = initSocket(token)
    setSocket(s)

    s.on('connect', () => {
      s.on('notification', () => setUnreadCount(c => c + 1))
    })
  } catch (err) {
    // Socket failed — app still works without real-time features
    console.log('Socket unavailable — real-time features disabled')
  }

  notificationService.getUnreadCount()
    .then(r => setUnreadCount(r.data.count || 0))
    .catch(() => {})

  return () => {
    if (s) disconnectSocket()
  }
}, [])

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const navItems = NAV_CONFIG[role] || []

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 overflow-hidden">

      {/* ── Sidebar ── */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800
        flex flex-col transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:relative lg:translate-x-0 lg:flex
      `}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-5 border-b border-slate-100 dark:border-slate-800">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center shadow-glow-sm">
            <Stethoscope size={18} className="text-white" />
          </div>
          <div>
            <span className="font-display text-lg text-slate-900 dark:text-white">MediConnect</span>
            <p className="text-[10px] text-teal-600 dark:text-teal-400 font-medium capitalize">{role} Portal</p>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="ml-auto lg:hidden p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
            <X size={16} className="text-slate-500" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 overflow-y-auto space-y-0.5">
          {navItems.map(({ to, icon: Icon, label, end }) => (
            <NavLink key={to} to={to} end={end}
              className={({ isActive }) => isActive ? 'nav-item-active' : 'nav-item-inactive'}
              onClick={() => setSidebarOpen(false)}
            >
              <Icon size={17} />
              <span className="text-sm">{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* User info */}
        <div className="px-3 pb-4 border-t border-slate-100 dark:border-slate-800 pt-3 space-y-0.5">
          <button onClick={toggle} className="nav-item-inactive w-full">
            {dark ? <Sun size={17} /> : <Moon size={17} />}
            <span className="text-sm">{dark ? 'Light Mode' : 'Dark Mode'}</span>
          </button>
          <button onClick={handleLogout} className="nav-item-inactive w-full text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 hover:text-rose-600">
            <LogOut size={17} />
            <span className="text-sm">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* ── Main ── */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* Top Bar */}
        <header className="h-14 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3 px-4 flex-shrink-0">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800">
            <Menu size={18} className="text-slate-600 dark:text-slate-400" />
          </button>

          <div className="flex-1" />

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => setNotifOpen(o => !o)}
              className="relative p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Bell size={18} className="text-slate-600 dark:text-slate-400" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
            {notifOpen && (
              <NotificationPanel onClose={() => setNotifOpen(false)} onRead={() => setUnreadCount(0)} />
            )}
          </div>

          {/* User Avatar */}
          <button onClick={() => navigate(`/${role}/profile`)} className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
            {user?.avatar ? (
              <img src={user.avatar} alt="" className="w-7 h-7 rounded-full object-cover" />
            ) : (
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center text-white text-xs font-bold">
                {getInitials(`${user?.firstName} ${user?.lastName}`)}
              </div>
            )}
            <div className="hidden sm:block text-left">
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 leading-tight">{user?.firstName}</p>
              <p className="text-[10px] text-slate-400 capitalize">{user?.role}</p>
            </div>
          </button>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-7xl mx-auto px-4 py-6">
            <Outlet context={{ socket }} />
          </div>
        </main>
      </div>
    </div>
  )
}
