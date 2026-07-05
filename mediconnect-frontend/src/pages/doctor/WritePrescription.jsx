import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { appointmentService, prescriptionService } from '../../services/api'
import { getInitials, formatDate } from '../../utils/helpers'
import { Plus, Trash2, Save, FileText, ArrowLeft } from 'lucide-react'
import { LoadingSpinner } from '../../components/ui/index'
import toast from 'react-hot-toast'

const EMPTY_MED = { name: '', dosage: '', frequency: '', duration: '', instructions: '', quantity: '' }
const FREQ_OPTIONS = ['Once daily', 'Twice daily', 'Three times daily', 'Four times daily', 'Every 6 hours', 'Every 8 hours', 'Every 12 hours', 'Before meals', 'After meals', 'At bedtime', 'As needed']
const DURATION_OPTIONS = ['3 days', '5 days', '7 days', '10 days', '14 days', '1 month', '2 months', '3 months', 'Ongoing']

export default function WritePrescription() {
  const { appointmentId } = useParams()
  const navigate = useNavigate()
  const [appointment, setAppointment] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    diagnosis: [''],
    medications: [{ ...EMPTY_MED }],
    labTests: [''],
    advice: '',
    followUpDate: '',
  })

  useEffect(() => {
    appointmentService.getOne(appointmentId)
      .then(r => {
        setAppointment(r.data.data)
        // Pre-fill diagnosis from symptoms
        if (r.data.data?.symptoms?.length) {
          setForm(p => ({ ...p, diagnosis: [''] }))
        }
      })
      .catch(() => toast.error('Appointment not found'))
      .finally(() => setLoading(false))
  }, [appointmentId])

  const setField = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const addMed = () => setForm(p => ({ ...p, medications: [...p.medications, { ...EMPTY_MED }] }))
  const removeMed = (i) => setForm(p => ({ ...p, medications: p.medications.filter((_, idx) => idx !== i) }))
  const updateMed = (i, k, v) => setForm(p => ({
    ...p, medications: p.medications.map((m, idx) => idx === i ? { ...m, [k]: v } : m)
  }))

  const updateList = (field, i, v) => setForm(p => ({
    ...p, [field]: p[field].map((item, idx) => idx === i ? v : item)
  }))
  const addToList = (field) => setForm(p => ({ ...p, [field]: [...p[field], ''] }))
  const removeFromList = (field, i) => setForm(p => ({ ...p, [field]: p[field].filter((_, idx) => idx !== i) }))

  const handleSave = async () => {
    const validMeds = form.medications.filter(m => m.name && m.dosage && m.frequency && m.duration)
    if (validMeds.length === 0) { toast.error('Add at least one medication'); return }
    setSaving(true)
    try {
      await prescriptionService.create({
        appointment: appointmentId,
        patient: appointment?.patient?._id,
        doctor: appointment?.doctor?._id,
        diagnosis: form.diagnosis.filter(Boolean),
        medications: validMeds,
        labTests: form.labTests.filter(Boolean),
        advice: form.advice,
        followUpDate: form.followUpDate || undefined,
      })
      toast.success('Prescription saved!')
      navigate('/doctor/appointments')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner size={32} /></div>

  const patient = appointment?.patient

  return (
    <div className="max-w-3xl mx-auto space-y-5 animate-fade-in">
      <button onClick={() => navigate(-1)} className="btn-ghost text-sm">
        <ArrowLeft size={15} />Back
      </button>

      {/* Patient Info */}
      <div className="card p-5">
        <div className="flex items-center gap-4 mb-4">
          <FileText size={20} className="text-teal-600" />
          <h1 className="page-title mb-0">Write Prescription</h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-sm font-bold">
            {getInitials(`${patient?.firstName} ${patient?.lastName}`)}
          </div>
          <div>
            <p className="font-semibold text-slate-800 dark:text-slate-200">{patient?.firstName} {patient?.lastName}</p>
            <p className="text-xs text-slate-400">{formatDate(appointment?.appointmentDate)} · {appointment?.appointmentId}</p>
          </div>
          {patient?.bloodGroup && <span className="badge-rose ml-auto">{patient.bloodGroup}</span>}
        </div>
        {appointment?.symptoms?.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-3 pt-3 border-t border-slate-100 dark:border-slate-700">
            <span className="text-xs text-slate-400 mr-1">Reported symptoms:</span>
            {appointment.symptoms.map(s => (
              <span key={s} className="px-2 py-0.5 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 rounded-full text-[10px] font-medium">{s}</span>
            ))}
          </div>
        )}
      </div>

      {/* Diagnosis */}
      <div className="card p-5">
        <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-3">Diagnosis</h3>
        {form.diagnosis.map((d, i) => (
          <div key={i} className="flex gap-2 mb-2">
            <input value={d} onChange={e => updateList('diagnosis', i, e.target.value)}
              placeholder={`Diagnosis ${i + 1}`} className="input-field text-sm flex-1" />
            {form.diagnosis.length > 1 && (
              <button onClick={() => removeFromList('diagnosis', i)} className="p-2 hover:text-rose-500 transition-colors">
                <Trash2 size={15} />
              </button>
            )}
          </div>
        ))}
        <button onClick={() => addToList('diagnosis')} className="btn-ghost text-sm mt-1">
          <Plus size={14} />Add Diagnosis
        </button>
      </div>

      {/* Medications */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-slate-800 dark:text-slate-200">Medications</h3>
          <button onClick={addMed} className="btn-secondary text-sm py-1.5 px-3">
            <Plus size={14} />Add Medicine
          </button>
        </div>
        <div className="space-y-4">
          {form.medications.map((med, i) => (
            <div key={i} className="p-4 border border-slate-200 dark:border-slate-700 rounded-xl space-y-3 relative">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-teal-600 dark:text-teal-400">Medicine #{i + 1}</span>
                {form.medications.length > 1 && (
                  <button onClick={() => removeMed(i)} className="p-1 hover:text-rose-500 transition-colors">
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="label text-xs">Medicine Name *</label>
                  <input value={med.name} onChange={e => updateMed(i, 'name', e.target.value)}
                    placeholder="e.g. Paracetamol 500mg" className="input-field text-sm" />
                </div>
                <div>
                  <label className="label text-xs">Dosage *</label>
                  <input value={med.dosage} onChange={e => updateMed(i, 'dosage', e.target.value)}
                    placeholder="e.g. 1 tablet" className="input-field text-sm" />
                </div>
                <div>
                  <label className="label text-xs">Frequency *</label>
                  <select value={med.frequency} onChange={e => updateMed(i, 'frequency', e.target.value)} className="input-field text-sm">
                    <option value="">Select frequency</option>
                    {FREQ_OPTIONS.map(f => <option key={f}>{f}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label text-xs">Duration *</label>
                  <select value={med.duration} onChange={e => updateMed(i, 'duration', e.target.value)} className="input-field text-sm">
                    <option value="">Select duration</option>
                    {DURATION_OPTIONS.map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label text-xs">Quantity</label>
                  <input type="number" value={med.quantity} onChange={e => updateMed(i, 'quantity', e.target.value)}
                    placeholder="e.g. 30" className="input-field text-sm" />
                </div>
                <div className="col-span-2">
                  <label className="label text-xs">Special Instructions</label>
                  <input value={med.instructions} onChange={e => updateMed(i, 'instructions', e.target.value)}
                    placeholder="e.g. Take with food, avoid alcohol" className="input-field text-sm" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Lab Tests */}
      <div className="card p-5">
        <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-3">Lab Tests (Optional)</h3>
        {form.labTests.map((test, i) => (
          <div key={i} className="flex gap-2 mb-2">
            <input value={test} onChange={e => updateList('labTests', i, e.target.value)}
              placeholder={`Test ${i + 1} (e.g. CBC, Blood Sugar)`} className="input-field text-sm flex-1" />
            {form.labTests.length > 1 && (
              <button onClick={() => removeFromList('labTests', i)} className="p-2 hover:text-rose-500"><Trash2 size={15} /></button>
            )}
          </div>
        ))}
        <button onClick={() => addToList('labTests')} className="btn-ghost text-sm mt-1"><Plus size={14} />Add Test</button>
      </div>

      {/* Advice & Follow-up */}
      <div className="card p-5 space-y-4">
        <div>
          <label className="label">Doctor's Advice</label>
          <textarea value={form.advice} onChange={e => setField('advice', e.target.value)} rows={3}
            placeholder="Rest, diet, lifestyle changes, precautions..." className="input-field resize-none text-sm" />
        </div>
        <div>
          <label className="label">Follow-up Date (Optional)</label>
          <input type="date" value={form.followUpDate} onChange={e => setField('followUpDate', e.target.value)}
            min={new Date().toISOString().split('T')[0]} className="input-field text-sm w-auto" />
        </div>
      </div>

      <div className="flex gap-3 pb-6">
        <button onClick={() => navigate(-1)} className="btn-secondary flex-1 justify-center">Cancel</button>
        <button onClick={handleSave} disabled={saving} className="btn-primary flex-1 justify-center">
          {saving ? <LoadingSpinner size={16} /> : <Save size={15} />}
          Save Prescription
        </button>
      </div>
    </div>
  )
}
