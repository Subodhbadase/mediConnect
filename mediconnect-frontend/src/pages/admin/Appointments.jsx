import { useState, useEffect } from 'react'
import { adminService } from '../../services/api'
import { formatDate, formatCurrency, getInitials } from '../../utils/helpers'
import { Calendar, Search } from 'lucide-react'
import { StatusBadge, EmptyState, LoadingCard, TabBar, Pagination } from '../../components/ui/index'

export default function AdminAppointments() {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('')
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 })

  const fetch = async (page = 1, status = activeTab) => {
    setLoading(true)
    try {
      const { data } = await adminService.getAppointments({ status, page, limit: 15 })
      setAppointments(data.data || [])
      if (data.pagination) setPagination(data.pagination)
    } catch {}
    finally { setLoading(false) }
  }

  useEffect(() => { fetch(1) }, [activeTab])

  const TABS = [
    { value: '', label: 'All' },
    { value: 'pending', label: 'Pending' },
    { value: 'confirmed', label: 'Confirmed' },
    { value: 'completed', label: 'Completed' },
    { value: 'cancelled', label: 'Cancelled' },
  ]

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="page-title">Appointments</h1>
        <p className="page-subtitle">{pagination.total} total appointments</p>
      </div>

      <TabBar tabs={TABS} active={activeTab} onChange={setActiveTab} />

      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-4 space-y-3">{[1,2,3].map(i => <LoadingCard key={i} />)}</div>
        ) : appointments.length === 0 ? (
          <EmptyState icon={Calendar} title="No appointments" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-700">
                  {['Patient', 'Doctor', 'Date & Time', 'Type', 'Fee', 'Payment', 'Status'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                {appointments.map(a => (
                  <tr key={a._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-800 dark:text-slate-200">{a.patient?.firstName} {a.patient?.lastName}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400">Dr. {a.doctor?.user?.firstName} {a.doctor?.user?.lastName}</td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      <div>{formatDate(a.appointmentDate)}</div>
                      <div className="text-slate-400">{a.startTime}</div>
                    </td>
                    <td className="px-4 py-3"><span className="badge-slate capitalize">{a.type}</span></td>
                    <td className="px-4 py-3 font-medium text-slate-700 dark:text-slate-300">{formatCurrency(a.fee)}</td>
                    <td className="px-4 py-3"><StatusBadge status={a.paymentStatus} /></td>
                    <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <Pagination page={pagination.page} pages={pagination.pages} onPageChange={(p) => fetch(p)} />
    </div>
  )
}
