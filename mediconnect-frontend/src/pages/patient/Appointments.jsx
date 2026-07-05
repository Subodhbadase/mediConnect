import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { appointmentService } from '../../services/api'
import { formatDate, formatCurrency, getInitials, getStatusColor } from '../../utils/helpers'
import { Calendar, Video, Clock, Search, Filter, ChevronRight, MapPin } from 'lucide-react'
import { StatusBadge, EmptyState, LoadingCard, TabBar, Pagination } from '../../components/ui/index'

const TABS = [
  { value: '', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
]

export default function PatientAppointments() {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('')
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 })
  const [search, setSearch] = useState('')

  const fetch = async (page = 1, status = activeTab) => {
    setLoading(true)
    try {
      const { data } = await appointmentService.getMyAppointments({ status, page, limit: 10 })
      setAppointments(data.data || [])
      if (data.pagination) setPagination(data.pagination)
    } catch {}
    finally { setLoading(false) }
  }

  useEffect(() => { fetch(1, activeTab) }, [activeTab])

  const filtered = search
    ? appointments.filter(a => {
        const name = `${a.doctor?.user?.firstName} ${a.doctor?.user?.lastName}`.toLowerCase()
        return name.includes(search.toLowerCase()) || a.doctor?.specialization?.[0]?.toLowerCase().includes(search.toLowerCase())
      })
    : appointments

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">My Appointments</h1>
          <p className="page-subtitle">{pagination.total} total appointments</p>
        </div>
        <Link to="/patient/doctors" className="btn-primary text-sm hidden sm:flex">
          <Calendar size={15} />New Booking
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <TabBar tabs={TABS} active={activeTab} onChange={(v) => { setActiveTab(v) }} />
        <div className="relative sm:ml-auto">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search doctor..."
            className="input-field pl-8 py-2 text-sm w-56" />
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">{[1,2,3].map(i => <LoadingCard key={i} />)}</div>
      ) : filtered.length === 0 ? (
        <EmptyState icon={Calendar} title="No appointments found"
          description={activeTab ? `No ${activeTab} appointments` : 'Book your first consultation with a doctor'}
          action={<Link to="/patient/doctors" className="btn-primary text-sm">Find a Doctor</Link>} />
      ) : (
        <div className="space-y-3">
          {filtered.map(appt => (
            <AppointmentRow key={appt._id} appointment={appt} />
          ))}
        </div>
      )}

      <Pagination page={pagination.page} pages={pagination.pages} onPageChange={(p) => fetch(p)} />
    </div>
  )
}

function AppointmentRow({ appointment: a }) {
  const doctor = a.doctor?.user
  return (
    <Link to={`/patient/appointments/${a._id}`}
      className="card-hover block p-4 sm:p-5">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
          {getInitials(`${doctor?.firstName} ${doctor?.lastName}`)}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-semibold text-slate-800 dark:text-slate-200">
                Dr. {doctor?.firstName} {doctor?.lastName}
              </h3>
              <p className="text-xs text-teal-600 dark:text-teal-400">{a.doctor?.specialization?.[0]}</p>
            </div>
            <StatusBadge status={a.status} />
          </div>

          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2">
            <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
              <Calendar size={12} />{formatDate(a.appointmentDate)}
            </div>
            <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
              <Clock size={12} />{a.startTime} – {a.endTime}
            </div>
            <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
              {a.type === 'video' ? <Video size={12} /> : <MapPin size={12} />}
              <span className="capitalize">{a.type}</span>
            </div>
            <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
              {formatCurrency(a.fee)}
            </div>
          </div>

          {a.symptoms?.length > 0 && (
            <div className="flex gap-1 mt-2 flex-wrap">
              {a.symptoms.slice(0, 3).map(s => (
                <span key={s} className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-full text-[10px]">{s}</span>
              ))}
              {a.symptoms.length > 3 && <span className="text-[10px] text-slate-400">+{a.symptoms.length - 3} more</span>}
            </div>
          )}
        </div>

        <ChevronRight size={16} className="text-slate-300 dark:text-slate-600 flex-shrink-0 mt-1" />
      </div>
    </Link>
  )
}
