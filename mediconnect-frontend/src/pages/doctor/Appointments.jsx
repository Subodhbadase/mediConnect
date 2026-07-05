import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { appointmentService } from '../../services/api'
import { formatDate, formatSmartDate, formatCurrency, getInitials } from '../../utils/helpers'
import { Calendar, Clock, Video, Check, X, FileText, Search } from 'lucide-react'
import { StatusBadge, EmptyState, LoadingCard, TabBar, ConfirmDialog } from '../../components/ui/index'
import toast from 'react-hot-toast'

export default function DoctorAppointments() {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('')
  const [dateFilter, setDateFilter] = useState('')
  const [confirm, setConfirm] = useState(null) // { apptId, action, reason }
  const [acting, setActing] = useState(false)

  const fetch = async (status = activeTab) => {
    setLoading(true)
    try {
      const params = { limit: 30 }
      if (status) params.status = status
      if (dateFilter) params.date = dateFilter
      const { data } = await appointmentService.getDoctorAppointments(params)
      setAppointments(data.data || [])
    } catch {}
    finally { setLoading(false) }
  }

  useEffect(() => { fetch() }, [activeTab, dateFilter])

  const handleAction = async () => {
    if (!confirm) return
    setActing(true)
    try {
      await appointmentService.updateStatus(confirm.apptId, { status: confirm.action, reason: confirm.reason })
      setAppointments(p => p.map(a => a._id === confirm.apptId ? { ...a, status: confirm.action } : a))
      toast.success(`Appointment ${confirm.action}`)
      setConfirm(null)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed')
    } finally {
      setActing(false)
    }
  }

  const TABS = [
    { value: '', label: 'All' },
    { value: 'pending', label: 'Pending', count: appointments.filter(a => a.status === 'pending').length },
    { value: 'confirmed', label: 'Confirmed' },
    { value: 'completed', label: 'Completed' },
  ]

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="page-title">Appointments</h1>
          <p className="page-subtitle">{appointments.length} appointments</p>
        </div>
        <input type="date" value={dateFilter} onChange={e => setDateFilter(e.target.value)}
          className="input-field w-auto text-sm py-2" />
      </div>

      <TabBar tabs={TABS} active={activeTab} onChange={setActiveTab} />

      {loading ? (
        <div className="space-y-3">{[1,2,3].map(i => <LoadingCard key={i} />)}</div>
      ) : appointments.length === 0 ? (
        <EmptyState icon={Calendar} title="No appointments" description={activeTab ? `No ${activeTab} appointments` : 'No appointments found'} />
      ) : (
        <div className="space-y-3">
          {appointments.map(appt => {
            const patient = appt.patient
            const isPending = appt.status === 'pending'
            const isConfirmed = appt.status === 'confirmed'
            return (
              <div key={appt._id} className="card p-4 sm:p-5">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                    {getInitials(`${patient?.firstName} ${patient?.lastName}`)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between flex-wrap gap-2">
                      <div>
                        <h3 className="font-semibold text-slate-800 dark:text-slate-200">
                          {patient?.firstName} {patient?.lastName}
                        </h3>
                        <p className="text-xs text-slate-400">{patient?.email}</p>
                      </div>
                      <StatusBadge status={appt.status} />
                    </div>
                    <div className="flex flex-wrap gap-3 mt-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="flex items-center gap-1"><Calendar size={11} />{formatDate(appt.appointmentDate)}</span>
                      <span className="flex items-center gap-1"><Clock size={11} />{appt.startTime} – {appt.endTime}</span>
                      {appt.type === 'video' && <span className="flex items-center gap-1 text-teal-600"><Video size={11} />Video</span>}
                      <span>{formatCurrency(appt.fee)}</span>
                    </div>
                    {appt.symptoms?.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {appt.symptoms.slice(0, 3).map(s => (
                          <span key={s} className="px-2 py-0.5 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 rounded-full text-[10px] font-medium">{s}</span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 mt-4 pt-3 border-t border-slate-100 dark:border-slate-700">
                  {isPending && (
                    <>
                      <button onClick={() => setConfirm({ apptId: appt._id, action: 'confirmed' })}
                        className="flex items-center gap-1.5 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs rounded-xl font-medium transition-colors">
                        <Check size={13} />Accept
                      </button>
                      <button onClick={() => setConfirm({ apptId: appt._id, action: 'cancelled' })}
                        className="flex items-center gap-1.5 px-4 py-2 border border-rose-300 dark:border-rose-800 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-xs rounded-xl font-medium transition-colors">
                        <X size={13} />Reject
                      </button>
                    </>
                  )}
                  {isConfirmed && (
                    <>
                      <button onClick={() => setConfirm({ apptId: appt._id, action: 'completed' })}
                        className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs rounded-xl font-medium">
                        <Check size={13} />Mark Complete
                      </button>
                      {appt.type === 'video' && appt.videoRoomId && (
                        <Link to={`/video/${appt.videoRoomId}`}
                          className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs rounded-xl font-medium">
                          <Video size={13} />Start Call
                        </Link>
                      )}
                    </>
                  )}
                  {appt.status === 'confirmed' && (
                    <Link to={`/doctor/prescriptions/write/${appt._id}`}
                      className="flex items-center gap-1.5 px-4 py-2 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs rounded-xl font-medium ml-auto">
                      <FileText size={13} />Write Prescription
                    </Link>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      <ConfirmDialog
        open={!!confirm}
        onClose={() => setConfirm(null)}
        onConfirm={handleAction}
        loading={acting}
        title={confirm?.action === 'confirmed' ? 'Accept Appointment' : confirm?.action === 'completed' ? 'Complete Appointment' : 'Cancel Appointment'}
        message={`Are you sure you want to ${confirm?.action} this appointment?`}
        confirmText={confirm?.action === 'confirmed' ? 'Accept' : confirm?.action === 'completed' ? 'Mark Complete' : 'Cancel'}
        variant={confirm?.action === 'cancelled' ? 'danger' : 'primary'}
      />
    </div>
  )
}
