import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { doctorService, appointmentService, paymentService } from '../../services/api'
import { formatCurrency, formatDate, getInitials, generateTimeSlots } from '../../utils/helpers'
import { format, addDays, isBefore, startOfDay } from 'date-fns'
import { ArrowLeft, Clock, Video, MapPin, CreditCard, CheckCircle, ChevronRight } from 'lucide-react'
import { LoadingSpinner, Modal } from '../../components/ui/index'
import toast from 'react-hot-toast'

const STEPS = ['Select Slot', 'Details', 'Payment', 'Confirm']
const SYMPTOMS_SUGGESTIONS = ['Fever', 'Headache', 'Cough', 'Chest pain', 'Fatigue', 'Nausea', 'Back pain', 'Shortness of breath']

export default function BookAppointment() {
  const { doctorId } = useParams()
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [doctor, setDoctor] = useState(null)
  const [loading, setLoading] = useState(true)
  const [slotsLoading, setSlotsLoading] = useState(false)
  const [slots, setSlots] = useState([])
  const [booking, setBooking] = useState(false)

  const [selectedDate, setSelectedDate] = useState(null)
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [appointmentType, setAppointmentType] = useState('video')
  const [symptoms, setSymptoms] = useState([])
  const [symptomInput, setSymptomInput] = useState('')
  const [notes, setNotes] = useState('')
  const [priority, setPriority] = useState('medium')
  const [paymentGateway, setPaymentGateway] = useState('razorpay')
  const [createdAppointment, setCreatedAppointment] = useState(null)

  const today = startOfDay(new Date())
  const dateRange = Array.from({ length: 14 }, (_, i) => addDays(today, i))

  useEffect(() => {
    doctorService.getProfile(doctorId)
      .then(r => setDoctor(r.data.data))
      .catch(() => toast.error('Doctor not found'))
      .finally(() => setLoading(false))
  }, [doctorId])

  useEffect(() => {
    if (!selectedDate) return
    setSlotsLoading(true)
    appointmentService.getSlots({ doctorId, date: format(selectedDate, 'yyyy-MM-dd') })
      .then(r => setSlots(r.data.data || []))
      .catch(() => setSlots([]))
      .finally(() => setSlotsLoading(false))
  }, [selectedDate])

  const addSymptom = (s) => {
    const sym = s || symptomInput.trim()
    if (sym && !symptoms.includes(sym) && symptoms.length < 10) {
      setSymptoms(p => [...p, sym])
      setSymptomInput('')
    }
  }

  const handleBooking = async () => {
    if (!selectedDate || !selectedSlot) { toast.error('Please select a date and time slot'); return }
    if (symptoms.length === 0) { toast.error('Please add at least one symptom'); return }
    setBooking(true)
    try {
      const { data } = await appointmentService.book({
        doctorId, appointmentDate: format(selectedDate, 'yyyy-MM-dd'),
        startTime: selectedSlot, type: appointmentType, symptoms, notes, priority,
      })
      setCreatedAppointment(data.data)
      setStep(3)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed')
    } finally {
      setBooking(false)
    }
  }

  const handlePayment = async () => {
    if (!createdAppointment) return
    setBooking(true)
    try {
      if (paymentGateway === 'razorpay') {
        const { data } = await paymentService.createRazorpayOrder({ appointmentId: createdAppointment._id })
        const options = {
          key: data.data.keyId,
          amount: data.data.amount,
          currency: 'INR',
          name: 'MediConnect',
          description: `Consultation with Dr. ${doctor.user?.firstName}`,
          order_id: data.data.orderId,
          handler: async (response) => {
            await paymentService.verifyRazorpay(response)
            toast.success('Payment successful! Appointment confirmed.')
            navigate('/patient/appointments')
          },
          theme: { color: '#14b8a6' },
        }
        const rzp = new window.Razorpay(options)
        rzp.open()
      }
    } catch (err) {
      toast.error('Payment initialization failed')
    } finally {
      setBooking(false)
    }
  }

  const fee = appointmentType === 'video' ? (doctor?.videoConsultationFee || doctor?.consultationFee) : doctor?.consultationFee

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner size={32} /></div>
  if (!doctor) return null

  return (
    <div className="max-w-3xl mx-auto space-y-5 animate-fade-in">
      <Link to={`/patient/doctors/${doctorId}`} className="btn-ghost text-sm -ml-2">
        <ArrowLeft size={15} />Back to Doctor Profile
      </Link>

      {/* Doctor Info Bar */}
      <div className="card p-4 flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center text-white font-bold flex-shrink-0">
          {getInitials(`${doctor.user?.firstName} ${doctor.user?.lastName}`)}
        </div>
        <div className="flex-1">
          <p className="font-semibold text-slate-800 dark:text-slate-200">Dr. {doctor.user?.firstName} {doctor.user?.lastName}</p>
          <p className="text-xs text-teal-600 dark:text-teal-400">{doctor.specialization?.[0]}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-400">Fee</p>
          <p className="font-bold text-slate-800 dark:text-slate-200">{formatCurrency(fee)}</p>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center gap-2">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center flex-1">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 transition-all ${i <= step ? 'bg-teal-600 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-400'}`}>
              {i < step ? <CheckCircle size={14} /> : i + 1}
            </div>
            <span className={`ml-1.5 text-xs hidden sm:inline ${i <= step ? 'text-teal-600 dark:text-teal-400 font-medium' : 'text-slate-400'}`}>{s}</span>
            {i < STEPS.length - 1 && <div className={`flex-1 h-0.5 mx-2 ${i < step ? 'bg-teal-600' : 'bg-slate-200 dark:bg-slate-700'}`} />}
          </div>
        ))}
      </div>

      {/* Step 0: Select Slot */}
      {step === 0 && (
        <div className="card p-6 space-y-5 animate-slide-up">
          <h2 className="font-display text-xl text-slate-900 dark:text-white">Choose Date & Time</h2>

          {/* Appointment Type */}
          <div>
            <label className="label">Consultation Type</label>
            <div className="grid grid-cols-3 gap-2">
              {[{ value: 'video', icon: Video, label: 'Video Call' }, { value: 'in-person', icon: MapPin, label: 'In Person' }, { value: 'chat', icon: Clock, label: 'Chat' }].map(({ value, icon: Icon, label }) => (
                <button key={value} onClick={() => setAppointmentType(value)}
                  className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border text-sm font-medium transition-all ${appointmentType === value ? 'bg-teal-50 dark:bg-teal-950/30 border-teal-500 text-teal-700 dark:text-teal-300' : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:border-teal-300'}`}>
                  <Icon size={18} />
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Date Selection */}
          <div>
            <label className="label">Select Date</label>
            <div className="flex gap-2 overflow-x-auto pb-2">
              {dateRange.map(date => {
                const isSelected = selectedDate && format(date, 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd')
                const dayName = format(date, 'EEE')
                const dayNum = format(date, 'd')
                const isToday = format(date, 'yyyy-MM-dd') === format(today, 'yyyy-MM-dd')
                return (
                  <button key={date.toISOString()} onClick={() => { setSelectedDate(date); setSelectedSlot(null) }}
                    className={`flex flex-col items-center p-2.5 rounded-xl min-w-[54px] transition-all border ${isSelected ? 'bg-teal-600 border-teal-600 text-white shadow-glow-sm' : 'border-slate-200 dark:border-slate-700 hover:border-teal-300 text-slate-600 dark:text-slate-400'}`}>
                    <span className="text-[10px] font-medium uppercase">{isToday ? 'Today' : dayName}</span>
                    <span className="text-lg font-bold leading-none mt-0.5">{dayNum}</span>
                    <span className="text-[9px] opacity-70">{format(date, 'MMM')}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Time Slots */}
          {selectedDate && (
            <div>
              <label className="label">Available Time Slots</label>
              {slotsLoading ? (
                <div className="flex justify-center py-4"><LoadingSpinner /></div>
              ) : slots.length === 0 ? (
                <p className="text-sm text-slate-400 py-4 text-center">No slots available for this date</p>
              ) : (
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                  {slots.map(({ time, available }) => (
                    <button key={time} onClick={() => available && setSelectedSlot(time)} disabled={!available}
                      className={`py-2 px-1 rounded-xl text-xs font-medium transition-all border ${selectedSlot === time ? 'bg-teal-600 border-teal-600 text-white' : available ? 'border-slate-200 dark:border-slate-700 hover:border-teal-400 hover:bg-teal-50 dark:hover:bg-teal-950/20 text-slate-700 dark:text-slate-300' : 'border-slate-100 dark:border-slate-800 text-slate-300 dark:text-slate-600 cursor-not-allowed line-through'}`}>
                      {time}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <button onClick={() => setStep(1)} disabled={!selectedDate || !selectedSlot} className="btn-primary w-full justify-center py-3">
            Continue <ChevronRight size={16} />
          </button>
        </div>
      )}

      {/* Step 1: Details */}
      {step === 1 && (
        <div className="card p-6 space-y-5 animate-slide-up">
          <h2 className="font-display text-xl text-slate-900 dark:text-white">Consultation Details</h2>

          <div>
            <label className="label">Symptoms *</label>
            <div className="flex flex-wrap gap-2 mb-2">
              {symptoms.map(s => (
                <span key={s} className="flex items-center gap-1 px-2.5 py-1 bg-teal-50 dark:bg-teal-950/30 text-teal-700 dark:text-teal-300 rounded-full text-xs font-medium">
                  {s}
                  <button onClick={() => setSymptoms(p => p.filter(x => x !== s))} className="text-teal-400 hover:text-teal-600">×</button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input value={symptomInput} onChange={e => setSymptomInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSymptom())}
                placeholder="Type a symptom and press Enter" className="input-field flex-1 text-sm" />
              <button onClick={() => addSymptom()} className="btn-secondary text-sm px-3">Add</button>
            </div>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {SYMPTOMS_SUGGESTIONS.filter(s => !symptoms.includes(s)).slice(0, 6).map(s => (
                <button key={s} onClick={() => addSymptom(s)}
                  className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-full text-xs hover:bg-teal-50 hover:text-teal-700 transition-colors">
                  + {s}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="label">Priority Level</label>
            <div className="grid grid-cols-4 gap-2">
              {[{ value: 'low', label: 'Low', color: 'green' }, { value: 'medium', label: 'Medium', color: 'amber' }, { value: 'high', label: 'High', color: 'orange' }, { value: 'emergency', label: 'Emergency', color: 'rose' }].map(({ value, label, color }) => (
                <button key={value} onClick={() => setPriority(value)}
                  className={`py-2 rounded-xl text-xs font-medium border transition-all ${priority === value ? `bg-${color}-100 dark:bg-${color}-900/30 border-${color}-400 text-${color}-700 dark:text-${color}-300` : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:border-slate-300'}`}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="label">Additional Notes (optional)</label>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3}
              placeholder="Any medical history, current medications, or specific concerns..."
              className="input-field resize-none text-sm" />
          </div>

          <div className="flex gap-3">
            <button onClick={() => setStep(0)} className="btn-secondary flex-1 justify-center">Back</button>
            <button onClick={() => setStep(2)} disabled={symptoms.length === 0} className="btn-primary flex-1 justify-center">
              Continue <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Payment */}
      {step === 2 && (
        <div className="card p-6 space-y-5 animate-slide-up">
          <h2 className="font-display text-xl text-slate-900 dark:text-white">Payment</h2>

          {/* Summary */}
          <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Doctor</span>
              <span className="font-medium text-slate-800 dark:text-slate-200">Dr. {doctor.user?.firstName} {doctor.user?.lastName}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Date & Time</span>
              <span className="font-medium text-slate-800 dark:text-slate-200">{format(selectedDate, 'MMM dd, yyyy')} at {selectedSlot}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Type</span>
              <span className="font-medium text-slate-800 dark:text-slate-200 capitalize">{appointmentType}</span>
            </div>
            <div className="flex justify-between text-sm pt-2 border-t border-slate-200 dark:border-slate-700">
              <span className="font-semibold text-slate-700 dark:text-slate-300">Total</span>
              <span className="font-bold text-teal-600 dark:text-teal-400">{formatCurrency(fee)}</span>
            </div>
          </div>

          <div>
            <label className="label">Payment Method</label>
            <div className="grid grid-cols-2 gap-3">
              {[{ value: 'razorpay', label: '🇮🇳 Razorpay', sub: 'UPI, Cards, Netbanking' }, { value: 'stripe', label: '💳 Stripe', sub: 'International Cards' }].map(({ value, label, sub }) => (
                <button key={value} onClick={() => setPaymentGateway(value)}
                  className={`p-3 rounded-xl border text-left transition-all ${paymentGateway === value ? 'border-teal-500 bg-teal-50 dark:bg-teal-950/30' : 'border-slate-200 dark:border-slate-700 hover:border-teal-300'}`}>
                  <p className="font-medium text-sm text-slate-800 dark:text-slate-200">{label}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{sub}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3">
            <button onClick={() => setStep(1)} className="btn-secondary flex-1 justify-center">Back</button>
            <button onClick={handleBooking} disabled={booking} className="btn-primary flex-1 justify-center">
              {booking ? <LoadingSpinner size={16} /> : <><CreditCard size={15} />Confirm & Pay</>}
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Confirmed */}
      {step === 3 && (
        <div className="card p-8 text-center space-y-4 animate-slide-up">
          <div className="w-16 h-16 rounded-full bg-teal-100 dark:bg-teal-900/40 flex items-center justify-center mx-auto">
            <CheckCircle size={32} className="text-teal-600" />
          </div>
          <h2 className="text-2xl font-display text-slate-900 dark:text-white">Appointment Booked!</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">Your appointment has been booked. Complete payment to confirm.</p>
          {createdAppointment && (
            <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-4 text-left space-y-2">
              <p className="text-xs text-slate-400 text-center font-medium uppercase tracking-wide">Appointment ID</p>
              <p className="text-center font-mono font-bold text-teal-600 dark:text-teal-400">{createdAppointment.appointmentId}</p>
            </div>
          )}
          <div className="flex gap-3">
            <button onClick={handlePayment} disabled={booking} className="btn-primary flex-1 justify-center">
              {booking ? <LoadingSpinner size={16} /> : <><CreditCard size={15} />Pay {formatCurrency(fee)}</>}
            </button>
            <button onClick={() => navigate('/patient/appointments')} className="btn-secondary flex-1 justify-center">
              Pay Later
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
