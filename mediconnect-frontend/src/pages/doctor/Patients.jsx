import { useState, useEffect } from 'react'
import { appointmentService } from '../../services/api'
import { formatDate, getInitials } from '../../utils/helpers'
import { Users, Search, Calendar, Phone, Mail } from 'lucide-react'
import { EmptyState, LoadingCard, Avatar } from '../../components/ui/index'

export default function DoctorPatients() {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    appointmentService.getDoctorAppointments({ limit: 100 })
      .then(r => setAppointments(r.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  // Unique patients
  const patientMap = {}
  appointments.forEach(a => {
    if (a.patient?._id && !patientMap[a.patient._id]) {
      patientMap[a.patient._id] = {
        ...a.patient,
        lastVisit: a.appointmentDate,
        totalVisits: 1,
        symptoms: a.symptoms || [],
      }
    } else if (a.patient?._id) {
      patientMap[a.patient._id].totalVisits++
      if (new Date(a.appointmentDate) > new Date(patientMap[a.patient._id].lastVisit)) {
        patientMap[a.patient._id].lastVisit = a.appointmentDate
      }
    }
  })

  const patients = Object.values(patientMap).filter(p => {
    if (!search) return true
    const name = `${p.firstName} ${p.lastName}`.toLowerCase()
    return name.includes(search.toLowerCase()) || p.email?.toLowerCase().includes(search.toLowerCase())
  })

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="page-title">My Patients</h1>
          <p className="page-subtitle">{patients.length} unique patients</p>
        </div>
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search patients..."
            className="input-field pl-9 text-sm py-2 w-56" />
        </div>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3,4,5,6].map(i => <LoadingCard key={i} />)}
        </div>
      ) : patients.length === 0 ? (
        <EmptyState icon={Users} title="No patients yet" description="Patients will appear here after completed appointments" />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {patients.map(patient => (
            <div key={patient._id} className="card p-4 hover:shadow-card-hover transition-shadow">
              <div className="flex items-center gap-3 mb-3">
                <Avatar name={`${patient.firstName} ${patient.lastName}`} src={patient.avatar} size="md" />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-slate-800 dark:text-slate-200 truncate">
                    {patient.firstName} {patient.lastName}
                  </p>
                  <p className="text-xs text-slate-400 capitalize">{patient.gender || 'Patient'}</p>
                </div>
                <span className="badge-teal">{patient.totalVisits} visit{patient.totalVisits > 1 ? 's' : ''}</span>
              </div>

              <div className="space-y-1.5 text-xs text-slate-500 dark:text-slate-400">
                {patient.email && (
                  <div className="flex items-center gap-1.5 truncate">
                    <Mail size={11} className="flex-shrink-0" />
                    <span className="truncate">{patient.email}</span>
                  </div>
                )}
                {patient.phone && (
                  <div className="flex items-center gap-1.5">
                    <Phone size={11} />
                    <span>{patient.phone}</span>
                  </div>
                )}
                <div className="flex items-center gap-1.5">
                  <Calendar size={11} />
                  <span>Last visit: {formatDate(patient.lastVisit)}</span>
                </div>
                {patient.bloodGroup && (
                  <span className="badge-rose">{patient.bloodGroup}</span>
                )}
              </div>

              {patient.symptoms?.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-3 pt-3 border-t border-slate-100 dark:border-slate-700">
                  {patient.symptoms.slice(0, 2).map(s => (
                    <span key={s} className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-full text-[10px]">{s}</span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
