import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { doctorService, appointmentService } from '../../services/api'
import { formatSmartDate, formatCurrency, getInitials } from '../../utils/helpers'
import { Calendar, Users, Star, TrendingUp, Clock, CheckCircle, Video, ArrowRight, AlertCircle } from 'lucide-react'
import { StatusBadge, LoadingCard, EmptyState } from '../../components/ui/index'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

export default function DoctorDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [todayAppts, setTodayAppts] = useState([])

  useEffect(() => {
    Promise.all([
      doctorService.getDashboard(),
      appointmentService.getDoctorAppointments({ date: new Date().toISOString().slice(0, 10), limit: 20 }),
    ]).then(([dashRes, apptRes]) => {
      setStats(dashRes.data.data)
      setTodayAppts(apptRes.data.data || [])
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const s = stats?.stats || {}

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="page-title">Doctor Dashboard</h1>
          <p className="page-subtitle">Welcome back, here's your overview</p>
        </div>
        <Link to="/doctor/availability" className="btn-primary text-sm hidden sm:flex">
          <Clock size={15} />Set Availability
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Today's Appointments", value: s.todayAppointments ?? '—', icon: Calendar, color: 'bg-teal-600', sub: 'Scheduled today' },
          { label: 'Pending Requests', value: s.pendingAppointments ?? '—', icon: Clock, color: 'bg-amber-500', sub: 'Awaiting response' },
          { label: 'This Month', value: s.monthAppointments ?? '—', icon: Users, color: 'bg-blue-600', sub: 'Consultations' },
          { label: 'Rating', value: s.rating ? `${s.rating.toFixed(1)}★` : '—', icon: Star, color: 'bg-purple-600', sub: `${s.totalReviews || 0} reviews` },
        ].map(({ label, value, icon: Icon, color, sub }) => (
          <div key={label} className="card p-5">
            <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center mb-3`}>
              <Icon size={18} className="text-white" />
            </div>
            <p className="text-2xl font-display text-slate-900 dark:text-white">{loading ? '...' : value}</p>
            <p className="text-xs font-medium text-slate-600 dark:text-slate-300 mt-0.5">{label}</p>
            <p className="text-xs text-slate-400">{sub}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        {/* Today's Schedule */}
        <div className="lg:col-span-2 card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-700">
            <h2 className="font-semibold text-slate-800 dark:text-slate-200">Today's Schedule</h2>
            <Link to="/doctor/appointments" className="text-sm text-teal-600 hover:underline flex items-center gap-1">
              All appointments <ArrowRight size={13} />
            </Link>
          </div>
          {loading ? (
            <div className="p-4 space-y-3">{[1,2].map(i => <LoadingCard key={i} />)}</div>
          ) : todayAppts.length === 0 ? (
            <EmptyState icon={Calendar} title="No appointments today" description="You have a free schedule today" />
          ) : (
            <div className="divide-y divide-slate-50 dark:divide-slate-800">
              {todayAppts.map(appt => (
                <div key={appt._id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <div className="text-center w-12 flex-shrink-0">
                    <p className="text-xs font-bold text-teal-600 dark:text-teal-400">{appt.startTime}</p>
                    <p className="text-[10px] text-slate-400">{appt.endTime}</p>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                    {getInitials(`${appt.patient?.firstName} ${appt.patient?.lastName}`)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                      {appt.patient?.firstName} {appt.patient?.lastName}
                    </p>
                    <p className="text-xs text-slate-400 truncate">{appt.symptoms?.slice(0, 2).join(', ')}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <StatusBadge status={appt.status} />
                    {appt.type === 'video' && <Video size={13} className="text-teal-500" />}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="space-y-3">
          <div className="card p-4">
            <h3 className="font-semibold text-slate-700 dark:text-slate-300 text-sm mb-3">Quick Actions</h3>
            <div className="space-y-2">
              {[
                { to: '/doctor/appointments', icon: Calendar, label: 'View All Appointments' },
                { to: '/doctor/availability', icon: Clock, label: 'Manage Availability' },
                { to: '/doctor/patients', icon: Users, label: 'Patient Records' },
                { to: '/doctor/profile', icon: Star, label: 'Edit Profile' },
              ].map(({ to, icon: Icon, label }) => (
                <Link key={to} to={to} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors group">
                  <div className="w-8 h-8 rounded-lg bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center group-hover:bg-teal-600 transition-colors">
                    <Icon size={15} className="text-teal-600 group-hover:text-white transition-colors" />
                  </div>
                  <span className="text-sm text-slate-600 dark:text-slate-400">{label}</span>
                  <ArrowRight size={13} className="ml-auto text-slate-300 group-hover:text-teal-600 transition-colors" />
                </Link>
              ))}
            </div>
          </div>

          {s.monthlyRevenue !== undefined && (
            <div className="card p-4">
              <p className="text-xs text-slate-400 mb-1">Monthly Revenue</p>
              <p className="text-2xl font-display text-teal-600 dark:text-teal-400">{formatCurrency(s.monthlyRevenue)}</p>
              <p className="text-xs text-slate-400 mt-1">From completed consultations</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
