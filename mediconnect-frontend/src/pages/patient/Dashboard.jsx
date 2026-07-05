import { useEffect, useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { appointmentService, doctorService } from '../../services/api'
import { formatSmartDate, formatCurrency, getInitials } from '../../utils/helpers'
import { Calendar, Brain, Search, Clock, CheckCircle, Video, ArrowRight, User, FileText } from 'lucide-react'
import { StatusBadge, LoadingCard, EmptyState } from '../../components/ui/index'

function StatCard({ icon: Icon, label, value, color, sub }) {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between mb-3">
        <div className={`stat-icon ${color}`}><Icon size={18} className="text-white" /></div>
      </div>
      <p className="text-2xl font-display text-slate-900 dark:text-white">{value}</p>
      <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{label}</p>
      {sub && <p className="text-xs text-teal-600 dark:text-teal-400 mt-1">{sub}</p>}
    </div>
  )
}

export default function PatientDashboard() {
  const { user } = useAuth()
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  useEffect(() => {
    appointmentService.getMyAppointments({ upcoming: true, limit: 5 })
      .then(r => setAppointments(r.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const stats = {
    total: appointments.length,
    upcoming: appointments.filter(a => a.status === 'confirmed').length,
    completed: 0,
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="page-title">{greeting}, {user?.firstName} 👋</h1>
          <p className="page-subtitle">How are you feeling today?</p>
        </div>
        <Link to="/patient/doctors" className="btn-primary text-sm hidden sm:flex">
          <Search size={15} />Book Appointment
        </Link>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { to: '/patient/doctors', icon: Search, label: 'Find Doctor', color: 'bg-teal-600', desc: 'Browse specialists' },
          { to: '/patient/ai-chat', icon: Brain, label: 'AI Consult', color: 'bg-violet-600', desc: 'Check symptoms' },
          { to: '/patient/appointments', icon: Calendar, label: 'Appointments', color: 'bg-blue-600', desc: 'View schedule' },
          { to: '/patient/prescriptions', icon: FileText, label: 'Prescriptions', color: 'bg-emerald-600', desc: 'Your medicines' },
        ].map(({ to, icon: Icon, label, color, desc }) => (
          <Link key={to} to={to} className="card-hover p-4 group">
            <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
              <Icon size={18} className="text-white" />
            </div>
            <p className="font-semibold text-sm text-slate-800 dark:text-slate-200">{label}</p>
            <p className="text-xs text-slate-400 mt-0.5">{desc}</p>
          </Link>
        ))}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <StatCard icon={Calendar} label="Upcoming" value={stats.upcoming} color="bg-teal-600" />
        <StatCard icon={CheckCircle} label="Completed" value={stats.completed} color="bg-emerald-600" />
        <StatCard icon={Clock} label="Pending" value={appointments.filter(a => a.status === 'pending').length} color="bg-amber-500" />
      </div>

      {/* Upcoming Appointments */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-700">
          <h2 className="font-semibold text-slate-800 dark:text-slate-200">Upcoming Appointments</h2>
          <Link to="/patient/appointments" className="text-sm text-teal-600 hover:underline flex items-center gap-1">
            View all <ArrowRight size={13} />
          </Link>
        </div>
        <div className="divide-y divide-slate-50 dark:divide-slate-800">
          {loading ? (
            <div className="p-4 space-y-3">{[1,2].map(i => <LoadingCard key={i} />)}</div>
          ) : appointments.length === 0 ? (
            <EmptyState icon={Calendar} title="No upcoming appointments"
              description="Book a consultation with a verified doctor"
              action={<Link to="/patient/doctors" className="btn-primary text-sm">Find a Doctor</Link>} />
          ) : (
            appointments.map(appt => (
              <Link key={appt._id} to={`/patient/appointments/${appt._id}`}
                className="flex items-center gap-4 px-5 py-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                  {getInitials(`${appt.doctor?.user?.firstName} ${appt.doctor?.user?.lastName}`)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm text-slate-800 dark:text-slate-200 truncate">
                    Dr. {appt.doctor?.user?.firstName} {appt.doctor?.user?.lastName}
                  </p>
                  <p className="text-xs text-slate-400 truncate">{appt.doctor?.specialization?.[0]}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-xs font-medium text-slate-600 dark:text-slate-300">{formatSmartDate(appt.appointmentDate)}</p>
                  <p className="text-xs text-slate-400">{appt.startTime}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <StatusBadge status={appt.status} />
                  {appt.type === 'video' && <span className="text-[10px] text-teal-600 flex items-center gap-0.5"><Video size={10} />Video</span>}
                </div>
              </Link>
            ))
          )}
        </div>
      </div>

      {/* AI Promo Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-violet-600 to-purple-800 p-6">
        <div className="absolute right-0 top-0 w-40 h-40 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="relative flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Brain size={20} className="text-violet-200" />
              <span className="text-violet-200 text-xs font-semibold uppercase tracking-wider">AI Consultation</span>
            </div>
            <h3 className="text-xl font-display text-white mb-1">Not sure what's wrong?</h3>
            <p className="text-violet-200 text-sm">Describe your symptoms to our AI and get instant insights.</p>
          </div>
          <Link to="/patient/ai-chat" className="flex-shrink-0 ml-4 px-4 py-2 bg-white text-violet-700 rounded-xl text-sm font-semibold hover:bg-violet-50 transition-colors">
            Try Now <ArrowRight size={14} className="inline ml-1" />
          </Link>
        </div>
      </div>
    </div>
  )
}
