// Admin Payments
import { useState, useEffect } from 'react'
import { adminService } from '../../services/api'
import { formatDate, formatCurrency } from '../../utils/helpers'
import { CreditCard, TrendingUp } from 'lucide-react'
import { StatusBadge, EmptyState, LoadingCard, Pagination } from '../../components/ui/index'

export function AdminPayments() {
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 })
  const [summary, setSummary] = useState({ total: 0, completed: 0, refunded: 0 })

  const fetch = async (page = 1) => {
    setLoading(true)
    try {
      const { data } = await adminService.getPayments({ page, limit: 15 })
      setPayments(data.data || [])
      if (data.pagination) setPagination(data.pagination)
      if (data.summary) setSummary(data.summary)
    } catch {}
    finally { setLoading(false) }
  }

  useEffect(() => { fetch() }, [])

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="page-title">Payments</h1>
        <p className="page-subtitle">{pagination.total} transactions</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Revenue', value: formatCurrency(summary.total || 0), color: 'bg-emerald-600' },
          { label: 'Completed', value: summary.completed || 0, color: 'bg-teal-600' },
          { label: 'Refunded', value: summary.refunded || 0, color: 'bg-amber-500' },
        ].map(({ label, value, color }) => (
          <div key={label} className="card p-4">
            <div className={`w-8 h-8 rounded-lg ${color} mb-2`} />
            <p className="text-xl font-display text-slate-900 dark:text-white">{value}</p>
            <p className="text-xs text-slate-400">{label}</p>
          </div>
        ))}
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-4 space-y-3">{[1,2,3].map(i => <LoadingCard key={i} />)}</div>
        ) : payments.length === 0 ? (
          <EmptyState icon={CreditCard} title="No payments" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-700">
                  {['Payment ID', 'Patient', 'Doctor', 'Amount', 'Gateway', 'Date', 'Status'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                {payments.map(p => (
                  <tr key={p._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">{p.paymentId}</td>
                    <td className="px-4 py-3 text-slate-700 dark:text-slate-300">{p.patient?.firstName} {p.patient?.lastName}</td>
                    <td className="px-4 py-3 text-slate-500">Dr. {p.doctor?.firstName} {p.doctor?.lastName}</td>
                    <td className="px-4 py-3 font-semibold text-slate-800 dark:text-slate-200">{formatCurrency(p.amount)}</td>
                    <td className="px-4 py-3"><span className="badge-slate capitalize">{p.gateway}</span></td>
                    <td className="px-4 py-3 text-xs text-slate-400">{formatDate(p.createdAt)}</td>
                    <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <Pagination page={pagination.page} pages={pagination.pages} onPageChange={fetch} />
    </div>
  )
}

export default AdminPayments
