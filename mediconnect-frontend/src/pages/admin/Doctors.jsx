import { useState, useEffect } from 'react'
import { adminService } from '../../services/api'
import { formatDate, getInitials } from '../../utils/helpers'
import { Stethoscope, CheckCircle, XCircle, Eye, Search, Filter } from 'lucide-react'
import { StatusBadge, EmptyState, LoadingCard, TabBar, Modal, LoadingSpinner } from '../../components/ui/index'
import toast from 'react-hot-toast'

export default function AdminDoctors() {
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('pending')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [rejectionReason, setRejectionReason] = useState('')
  const [acting, setActing] = useState(null)
  const [detailOpen, setDetailOpen] = useState(false)

  const fetch = async (status = activeTab) => {
    setLoading(true)
    try {
      const { data } = await adminService.getDoctors({ status, search, limit: 50 })
      setDoctors(data.data || [])
    } catch {}
    finally { setLoading(false) }
  }

  useEffect(() => { fetch() }, [activeTab, search])

  const handleApprove = async (doctorId) => {
    setActing(doctorId)
    try {
      await adminService.approveDoctor(doctorId)
      setDoctors(p => p.filter(d => d._id !== doctorId))
      toast.success('Doctor approved!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed')
    } finally { setActing(null) }
  }

  const handleReject = async () => {
    if (!selected || !rejectionReason.trim()) { toast.error('Please provide a rejection reason'); return }
    setActing(selected._id)
    try {
      await adminService.rejectDoctor(selected._id, { reason: rejectionReason })
      setDoctors(p => p.filter(d => d._id !== selected._id))
      setSelected(null)
      setRejectionReason('')
      toast.success('Doctor rejected')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed')
    } finally { setActing(null) }
  }

  const TABS = [
    { value: 'pending', label: 'Pending' },
    { value: 'under_review', label: 'Under Review' },
    { value: 'approved', label: 'Approved' },
    { value: 'rejected', label: 'Rejected' },
  ]

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="page-title">Doctor Management</h1>
          <p className="page-subtitle">{doctors.length} doctors</p>
        </div>
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search doctors..."
            className="input-field pl-9 text-sm py-2 w-56" />
        </div>
      </div>

      <TabBar tabs={TABS} active={activeTab} onChange={setActiveTab} />

      {loading ? (
        <div className="space-y-3">{[1,2,3].map(i => <LoadingCard key={i} />)}</div>
      ) : doctors.length === 0 ? (
        <EmptyState icon={Stethoscope} title={`No ${activeTab} doctors`} description="No doctors in this category" />
      ) : (
        <div className="space-y-3">
          {doctors.map(doc => {
            const user = doc.user
            return (
              <div key={doc._id} className="card p-4 sm:p-5">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center text-white font-bold flex-shrink-0">
                    {getInitials(`${user?.firstName} ${user?.lastName}`)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between flex-wrap gap-2">
                      <div>
                        <h3 className="font-semibold text-slate-800 dark:text-slate-200">
                          Dr. {user?.firstName} {user?.lastName}
                        </h3>
                        <p className="text-xs text-teal-600 dark:text-teal-400">{doc.specialization?.join(', ')}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{user?.email}</p>
                      </div>
                      <StatusBadge status={doc.verificationStatus} />
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>Reg: {doc.registrationNumber}</span>
                      <span>{doc.registrationCouncil}</span>
                      <span>{doc.experience} yrs exp</span>
                      <span>Applied: {formatDate(doc.createdAt)}</span>
                    </div>
                    {doc.verificationDocuments?.length > 0 && (
                      <p className="text-xs text-slate-400 mt-1">{doc.verificationDocuments.length} document(s) uploaded</p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mt-4 pt-3 border-t border-slate-100 dark:border-slate-700">
                  <button onClick={() => { setSelected(doc); setDetailOpen(true) }}
                    className="btn-ghost text-xs py-1.5 px-3">
                    <Eye size={13} />View Details
                  </button>
                  {doc.verificationStatus !== 'approved' && (
                    <button onClick={() => handleApprove(doc._id)} disabled={acting === doc._id}
                      className="flex items-center gap-1.5 px-4 py-1.5 bg-teal-600 hover:bg-teal-700 text-white text-xs rounded-xl font-medium transition-colors">
                      {acting === doc._id ? <LoadingSpinner size={12} /> : <CheckCircle size={13} />}Approve
                    </button>
                  )}
                  {doc.verificationStatus !== 'rejected' && (
                    <button onClick={() => setSelected(doc)}
                      className="flex items-center gap-1.5 px-4 py-1.5 border border-rose-300 dark:border-rose-800 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-xs rounded-xl font-medium transition-colors">
                      <XCircle size={13} />Reject
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Doctor Detail Modal */}
      <Modal open={detailOpen} onClose={() => setDetailOpen(false)} title="Doctor Details" maxWidth="max-w-xl">
        {selected && (
          <div className="space-y-3 text-sm">
            <div className="grid grid-cols-2 gap-3">
              {[
                ['Name', `Dr. ${selected.user?.firstName} ${selected.user?.lastName}`],
                ['Email', selected.user?.email],
                ['Specialization', selected.specialization?.join(', ')],
                ['Registration', selected.registrationNumber],
                ['Council', selected.registrationCouncil],
                ['Experience', `${selected.experience} years`],
                ['Consultation Fee', `₹${selected.consultationFee}`],
                ['City', selected.clinicAddress?.city || '—'],
              ].map(([k, v]) => (
                <div key={k}>
                  <p className="text-xs text-slate-400">{k}</p>
                  <p className="font-medium text-slate-700 dark:text-slate-300">{v || '—'}</p>
                </div>
              ))}
            </div>
            {selected.about && (
              <div>
                <p className="text-xs text-slate-400 mb-1">About</p>
                <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">{selected.about}</p>
              </div>
            )}
            {selected.verificationDocuments?.length > 0 && (
              <div>
                <p className="text-xs text-slate-400 mb-1">Documents</p>
                {selected.verificationDocuments.map((doc, i) => (
                  <a key={i} href={doc.url} target="_blank" rel="noreferrer"
                    className="text-teal-600 hover:underline text-xs block">{doc.type || `Document ${i + 1}`}</a>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Reject Modal */}
      <Modal open={!!selected && !detailOpen} onClose={() => setSelected(null)} title="Reject Doctor" maxWidth="max-w-sm">
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">
          Please provide a reason for rejecting Dr. {selected?.user?.firstName}'s application.
        </p>
        <textarea value={rejectionReason} onChange={e => setRejectionReason(e.target.value)} rows={3}
          placeholder="Reason for rejection..." className="input-field resize-none text-sm w-full mb-4" />
        <div className="flex gap-3">
          <button onClick={() => setSelected(null)} className="btn-secondary flex-1 justify-center">Cancel</button>
          <button onClick={handleReject} disabled={acting === selected?._id} className="btn-danger flex-1 justify-center">
            {acting === selected?._id ? <LoadingSpinner size={14} /> : 'Reject'}
          </button>
        </div>
      </Modal>
    </div>
  )
}
