import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { adminService } from '../../services/api'
import { formatCurrency, formatDate } from '../../utils/helpers'
import { Users, Stethoscope, Calendar, CreditCard, TrendingUp, AlertCircle, ArrowRight, CheckCircle, XCircle } from 'lucide-react'
import { LoadingCard, StatusBadge } from '../../components/ui/index'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts'

export default function AdminDashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    adminService.getDashboard()
      .then(r => setData(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const s = data?.stats || {}

  const statCards = [
    { label: 'Total Users', value: s.totalUsers ?? '—', icon: Users, color: 'bg-blue-600', change: '+12%' },
    { label: 'Total Doctors', value: s.totalDoctors ?? '—', icon: Stethoscope, color: 'bg-teal-600', change: '+8%' },
    { label: 'Appointments', value: s.totalAppointments ?? '—', icon: Calendar, color: 'bg-purple-600', change: '+24%' },
    { label: 'Revenue', value: s.totalRevenue ? formatCurrency(s.totalRevenue) : '—', icon: CreditCard, color: 'bg-emerald-600', change: '+18%' },
    { label: 'Pending Doctors', value: s.pendingDoctors ?? '—', icon: AlertCircle, color: 'bg-amber-500', change: '' },
    { label: 'Active Today', value: s.activeToday ?? '—', icon: TrendingUp, color: 'bg-rose-600', change: '' },
  ]

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="page-title">Admin Dashboard</h1>
        <p className="page-subtitle">Platform overview and management</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map(({ label, value, icon: Icon, color, change }) => (
          <div key={label} className="card p-5">
            <div className="flex items-start justify-between mb-3">
              <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center`}>
                <Icon size={18} className="text-white" />
              </div>
              {change && <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">{change}</span>}
            </div>
            <p className="text-2xl font-display text-slate-900 dark:text-white">{loading ? '...' : value}</p>
            <p className="text-xs text-slate-400 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        {/* Revenue Chart */}
        {data?.monthlyRevenue && (
          <div className="card p-5">
            <h3 className="font-semibold text-slate-700 dark:text-slate-300 mb-4">Monthly Revenue</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={data.monthlyRevenue}>
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip formatter={(v) => formatCurrency(v)} contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="revenue" fill="#14b8a6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Appointments Chart */}
        {data?.appointmentTrend && (
          <div className="card p-5">
            <h3 className="font-semibold text-slate-700 dark:text-slate-300 mb-4">Appointment Trend</h3>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={data.appointmentTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 8, fontSize: 12 }} />
                <Line type="monotone" dataKey="count" stroke="#14b8a6" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Pending Doctor Approvals */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-700">
          <h2 className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
            <AlertCircle size={16} className="text-amber-500" />
            Pending Doctor Approvals
          </h2>
          <Link to="/admin/doctors?status=pending" className="text-sm text-teal-600 hover:underline flex items-center gap-1">
            View all <ArrowRight size={13} />
          </Link>
        </div>
        {loading ? (
          <div className="p-4 space-y-3">{[1,2].map(i => <LoadingCard key={i} />)}</div>
        ) : !data?.pendingDoctors?.length ? (
          <div className="px-5 py-6 text-center">
            <CheckCircle size={24} className="text-teal-500 mx-auto mb-2" />
            <p className="text-sm text-slate-400">No pending approvals</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-50 dark:divide-slate-800">
            {data.pendingDoctors.slice(0, 5).map(doc => (
              <div key={doc._id} className="flex items-center gap-4 px-5 py-3.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                  {doc.user?.firstName?.[0]}{doc.user?.lastName?.[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    Dr. {doc.user?.firstName} {doc.user?.lastName}
                  </p>
                  <p className="text-xs text-slate-400">{doc.specialization?.[0]} · {formatDate(doc.createdAt)}</p>
                </div>
                <div className="flex gap-2">
                  <Link to="/admin/doctors" className="flex items-center gap-1 px-3 py-1.5 bg-teal-600 text-white text-xs rounded-lg hover:bg-teal-700 transition-colors">
                    <CheckCircle size={12} />Review
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Navigation */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { to: '/admin/users', icon: Users, label: 'Manage Users', color: 'from-blue-500 to-indigo-600' },
          { to: '/admin/doctors', icon: Stethoscope, label: 'Manage Doctors', color: 'from-teal-500 to-teal-700' },
          { to: '/admin/appointments', icon: Calendar, label: 'Appointments', color: 'from-purple-500 to-purple-700' },
          { to: '/admin/payments', icon: CreditCard, label: 'Payments', color: 'from-emerald-500 to-green-700' },
        ].map(({ to, icon: Icon, label, color }) => (
          <Link key={to} to={to} className="card-hover p-4 text-center group">
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform`}>
              <Icon size={18} className="text-white" />
            </div>
            <p className="text-xs font-medium text-slate-700 dark:text-slate-300">{label}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
