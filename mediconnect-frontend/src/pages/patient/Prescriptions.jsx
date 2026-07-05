import { useState, useEffect } from 'react'
import { prescriptionService } from '../../services/api'
import { formatDate, getInitials } from '../../utils/helpers'
import { FileText, Download, ChevronDown, ChevronUp, Pill } from 'lucide-react'
import { EmptyState, LoadingCard } from '../../components/ui/index'
import toast from 'react-hot-toast'

export default function PatientPrescriptions() {
  const [prescriptions, setPrescriptions] = useState([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState(null)

  useEffect(() => {
    prescriptionService.getMyPrescriptions()
      .then(r => setPrescriptions(r.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const handleDownload = async (id, prescId) => {
    try {
      const { data } = await prescriptionService.download(id)
      const url = URL.createObjectURL(new Blob([data], { type: 'application/pdf' }))
      const a = document.createElement('a'); a.href = url; a.download = `prescription-${prescId}.pdf`; a.click()
      URL.revokeObjectURL(url)
    } catch {
      toast.error('Download failed')
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5 animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Prescriptions</h1>
        <p className="page-subtitle">{prescriptions.length} prescriptions</p>
      </div>

      {loading ? (
        <div className="space-y-3">{[1,2,3].map(i => <LoadingCard key={i} />)}</div>
      ) : prescriptions.length === 0 ? (
        <EmptyState icon={FileText} title="No prescriptions yet" description="Prescriptions from your consultations will appear here" />
      ) : (
        <div className="space-y-3">
          {prescriptions.map(rx => {
            const isExpanded = expanded === rx._id
            const doctor = rx.doctor?.user
            return (
              <div key={rx._id} className="card overflow-hidden">
                <div className="flex items-center gap-4 p-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  onClick={() => setExpanded(isExpanded ? null : rx._id)}>
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                    <Pill size={16} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm text-slate-800 dark:text-slate-200">
                      Dr. {doctor?.firstName} {doctor?.lastName}
                    </p>
                    <p className="text-xs text-slate-400">{formatDate(rx.createdAt)} · ID: {rx.prescriptionId}</p>
                    {rx.diagnosis?.length > 0 && (
                      <p className="text-xs text-teal-600 dark:text-teal-400 mt-0.5">{rx.diagnosis.join(', ')}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={e => { e.stopPropagation(); handleDownload(rx._id, rx.prescriptionId) }}
                      className="btn-secondary text-xs py-1.5 px-3">
                      <Download size={13} />PDF
                    </button>
                    {isExpanded ? <ChevronUp size={16} className="text-slate-400" /> : <ChevronDown size={16} className="text-slate-400" />}
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-slate-100 dark:border-slate-700 p-4 bg-slate-50 dark:bg-slate-900/50 animate-slide-up">
                    {rx.medications?.length > 0 && (
                      <div className="mb-4">
                        <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase mb-2">Medications</h4>
                        <div className="space-y-2">
                          {rx.medications.map((med, i) => (
                            <div key={i} className="flex items-start gap-3 p-3 bg-white dark:bg-slate-800 rounded-xl">
                              <Pill size={14} className="text-teal-600 mt-0.5 flex-shrink-0" />
                              <div>
                                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{med.name}</p>
                                <p className="text-xs text-slate-500">{med.dosage} · {med.frequency} · {med.duration}</p>
                                {med.instructions && <p className="text-xs text-slate-400 mt-0.5 italic">{med.instructions}</p>}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {rx.advice && (
                      <div>
                        <h4 className="text-xs font-semibold text-slate-500 uppercase mb-1">Doctor's Advice</h4>
                        <p className="text-sm text-slate-600 dark:text-slate-400">{rx.advice}</p>
                      </div>
                    )}
                    {rx.followUpDate && (
                      <p className="text-xs text-teal-600 dark:text-teal-400 mt-3">
                        Follow-up: {formatDate(rx.followUpDate)}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
