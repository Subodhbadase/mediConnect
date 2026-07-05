import { useState, useEffect } from 'react'
import { adminService } from '../../services/api'
import { formatCurrency } from '../../utils/helpers'
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import { TrendingUp, Users, Calendar, CreditCard } from 'lucide-react'
import { LoadingSpinner } from '../../components/ui/index'

const COLORS = ['#14b8a6', '#6366f1', '#f59e0b', '#ef4444', '#10b981', '#3b82f6']

export default function AdminAnalytics() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState('30')

  useEffect(() => {
    adminService.getAnalytics({ period })
      .then(r => setData(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [period])

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner size={32} /></div>

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Analytics</h1>
          <p className="page-subtitle">Platform performance metrics</p>
        </div>
        <select value={period} onChange={e => setPeriod(e.target.value)}
          className="input-field text-sm py-2 w-36">
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
          <option value="90">Last 90 days</option>
          <option value="365">Last year</option>
        </select>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Revenue', value: formatCurrency(data?.totalRevenue || 0), icon: CreditCard, trend: '+18%', color: 'text-emerald-600' },
          { label: 'New Users', value: data?.newUsers || 0, icon: Users, trend: '+12%', color: 'text-blue-600' },
          { label: 'Appointments', value: data?.totalAppointments || 0, icon: Calendar, trend: '+24%', color: 'text-purple-600' },
          { label: 'Completion Rate', value: `${data?.completionRate || 0}%`, icon: TrendingUp, trend: '+3%', color: 'text-teal-600' },
        ].map(({ label, value, icon: Icon, trend, color }) => (
          <div key={label} className="card p-5">
            <div className="flex items-start justify-between mb-3">
              <Icon size={18} className={color} />
              <span className="text-xs font-semibold text-emerald-600">{trend}</span>
            </div>
            <p className="text-2xl font-display text-slate-900 dark:text-white">{value}</p>
            <p className="text-xs text-slate-400 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        {/* Revenue trend */}
        <div className="card p-5">
          <h3 className="font-semibold text-slate-700 dark:text-slate-300 mb-4">Revenue Trend</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={data?.revenueTrend || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:stroke-slate-700" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
              <Tooltip formatter={(v) => formatCurrency(v)} contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 8, fontSize: 12 }} />
              <Line type="monotone" dataKey="revenue" stroke="#14b8a6" strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Appointments by type */}
        <div className="card p-5">
          <h3 className="font-semibold text-slate-700 dark:text-slate-300 mb-4">Appointments by Type</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={data?.appointmentsByType || [{ name: 'Video', value: 60 }, { name: 'In-Person', value: 30 }, { name: 'Chat', value: 10 }]}
                cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={3} dataKey="value">
                {(data?.appointmentsByType || []).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 8, fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Top Specializations */}
        <div className="card p-5">
          <h3 className="font-semibold text-slate-700 dark:text-slate-300 mb-4">Top Specializations</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data?.topSpecializations || []} layout="vertical">
              <XAxis type="number" tick={{ fontSize: 10, fill: '#94a3b8' }} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 10, fill: '#94a3b8' }} width={100} />
              <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="count" fill="#6366f1" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* User Growth */}
        <div className="card p-5">
          <h3 className="font-semibold text-slate-700 dark:text-slate-300 mb-4">User Growth</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data?.userGrowth || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
              <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="patients" fill="#14b8a6" radius={[4, 4, 0, 0]} name="Patients" />
              <Bar dataKey="doctors" fill="#6366f1" radius={[4, 4, 0, 0]} name="Doctors" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
