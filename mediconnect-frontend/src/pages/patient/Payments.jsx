// Payments.jsx
import { useState, useEffect } from 'react'
import { paymentService } from '../../services/api'
import { formatDate, formatCurrency, getInitials } from '../../utils/helpers'
import { CreditCard, Download, RefreshCw } from 'lucide-react'
import { StatusBadge, EmptyState, LoadingCard, Pagination } from '../../components/ui/index'
import toast from 'react-hot-toast'

export function PatientPayments() {
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 })

  const fetch = async (page = 1) => {
    setLoading(true)
    try {
      const { data } = await paymentService.getMyPayments({ page, limit: 10 })
      setPayments(data.data || [])
      if (data.pagination) setPagination(data.pagination)
    } catch {}
    finally { setLoading(false) }
  }

  useEffect(() => { fetch() }, [])

  const totalPaid = payments.filter(p => p.status === 'completed').reduce((sum, p) => sum + p.amount, 0)

  return (
    <div className="max-w-3xl mx-auto space-y-5 animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Payments</h1>
        <p className="page-subtitle">{pagination.total} transactions</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Paid', value: formatCurrency(totalPaid), color: 'bg-teal-600' },
          { label: 'Transactions', value: pagination.total, color: 'bg-blue-600' },
          { label: 'Refunds', value: payments.filter(p => p.status === 'refunded').length, color: 'bg-amber-500' },
        ].map(({ label, value, color }) => (
          <div key={label} className="card p-4">
            <div className={`w-8 h-8 rounded-lg ${color} mb-3`} />
            <p className="text-xl font-display text-slate-900 dark:text-white">{value}</p>
            <p className="text-xs text-slate-400">{label}</p>
          </div>
        ))}
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-4 space-y-3">{[1,2,3].map(i => <LoadingCard key={i} />)}</div>
        ) : payments.length === 0 ? (
          <EmptyState icon={CreditCard} title="No payments yet" description="Payments will appear here after booking consultations" />
        ) : (
          <div className="divide-y divide-slate-50 dark:divide-slate-800">
            {payments.map(payment => {
              const appt = payment.appointment
              const doctor = appt?.doctor?.user || appt?.doctor
              return (
                <div key={payment._id} className="flex items-center gap-4 p-4">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                    {getInitials(`${doctor?.firstName} ${doctor?.lastName}`) || 'DR'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                      Dr. {doctor?.firstName} {doctor?.lastName}
                    </p>
                    <p className="text-xs text-slate-400">{formatDate(payment.createdAt)} · {payment.gateway}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-slate-800 dark:text-slate-200">{formatCurrency(payment.amount)}</p>
                    <StatusBadge status={payment.status} />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
      <Pagination page={pagination.page} pages={pagination.pages} onPageChange={fetch} />
    </div>
  )
}

export default PatientPayments
