// Doctor Profile
import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { doctorService } from '../../services/api'
import { SPECIALIZATIONS } from '../../utils/helpers'
import { Save, Upload, CheckCircle, AlertCircle } from 'lucide-react'
import { LoadingSpinner } from '../../components/ui/index'
import toast from 'react-hot-toast'

export function DoctorProfile() {
  const { user } = useAuth()
  const [form, setForm] = useState({
    specialization: [], registrationNumber: '', registrationCouncil: '',
    experience: '', consultationFee: '', videoConsultationFee: '',
    about: '', languages: [], clinicName: '',
    clinicAddress: { city: '', state: '', pincode: '' },
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [verificationStatus, setVerificationStatus] = useState('pending')

  useEffect(() => {
    doctorService.getMyProfile()
      .then(r => {
        const d = r.data.data
        setForm({
          specialization: d.specialization || [],
          registrationNumber: d.registrationNumber || '',
          registrationCouncil: d.registrationCouncil || '',
          experience: d.experience || '',
          consultationFee: d.consultationFee || '',
          videoConsultationFee: d.videoConsultationFee || '',
          about: d.about || '',
          languages: d.languages || [],
          clinicName: d.clinicName || '',
          clinicAddress: d.clinicAddress || { city: '', state: '', pincode: '' },
        })
        setVerificationStatus(d.verificationStatus)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }))
  const setAddr = (k) => (e) => setForm(p => ({ ...p, clinicAddress: { ...p.clinicAddress, [k]: e.target.value } }))

  const toggleSpec = (s) => setForm(p => ({
    ...p, specialization: p.specialization.includes(s) ? p.specialization.filter(x => x !== s) : [...p.specialization, s]
  }))

  const handleSave = async () => {
    setSaving(true)
    try {
      await doctorService.createOrUpdate(form)
      toast.success('Profile updated!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed')
    } finally {
      setSaving(false)
    }
  }

  const statusBadge = {
    pending: { label: 'Pending Verification', color: 'badge-amber', icon: AlertCircle },
    under_review: { label: 'Under Review', color: 'badge-teal', icon: AlertCircle },
    approved: { label: 'Verified Doctor', color: 'badge-green', icon: CheckCircle },
    rejected: { label: 'Rejected', color: 'badge-rose', icon: AlertCircle },
  }[verificationStatus] || { label: verificationStatus, color: 'badge-slate', icon: AlertCircle }

  return (
    <div className="max-w-2xl mx-auto space-y-5 animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Doctor Profile</h1>
        <div className="flex items-center gap-2 mt-2">
          <span className={statusBadge.color}><statusBadge.icon size={12} className="inline mr-1" />{statusBadge.label}</span>
        </div>
      </div>

      <div className="card p-6 space-y-5">
        <div>
          <label className="label">Specializations *</label>
          <div className="flex flex-wrap gap-2">
            {SPECIALIZATIONS.slice(0, 12).map(s => (
              <button key={s} type="button" onClick={() => toggleSpec(s)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${form.specialization.includes(s) ? 'bg-teal-600 border-teal-600 text-white' : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:border-teal-300'}`}>
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div><label className="label">Registration Number *</label><input value={form.registrationNumber} onChange={set('registrationNumber')} className="input-field" /></div>
          <div><label className="label">Registration Council *</label><input value={form.registrationCouncil} onChange={set('registrationCouncil')} placeholder="e.g. MCI" className="input-field" /></div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div><label className="label">Experience (years)</label><input type="number" value={form.experience} onChange={set('experience')} className="input-field" /></div>
          <div><label className="label">Consult Fee (₹)</label><input type="number" value={form.consultationFee} onChange={set('consultationFee')} className="input-field" /></div>
          <div><label className="label">Video Fee (₹)</label><input type="number" value={form.videoConsultationFee} onChange={set('videoConsultationFee')} className="input-field" /></div>
        </div>

        <div><label className="label">Clinic Name</label><input value={form.clinicName} onChange={set('clinicName')} className="input-field" /></div>

        <div className="grid grid-cols-2 gap-4">
          <div><label className="label">City</label><input value={form.clinicAddress.city} onChange={setAddr('city')} className="input-field" /></div>
          <div><label className="label">State</label><input value={form.clinicAddress.state} onChange={setAddr('state')} className="input-field" /></div>
        </div>

        <div><label className="label">About / Bio</label>
          <textarea value={form.about} onChange={set('about')} rows={4} placeholder="Tell patients about your expertise..." className="input-field resize-none" />
        </div>

        <button onClick={handleSave} disabled={saving} className="btn-primary">
          {saving ? <LoadingSpinner size={16} /> : <Save size={15} />}Save Profile
        </button>
      </div>
    </div>
  )
}

export default DoctorProfile
