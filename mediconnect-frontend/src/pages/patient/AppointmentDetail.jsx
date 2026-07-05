import { useState, useEffect, useRef } from 'react'
import { useParams, Link, useNavigate, useOutletContext } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { appointmentService } from '../../services/api'
import { formatDate, formatDateTime, formatCurrency, getInitials } from '../../utils/helpers'
import { ArrowLeft, Video, MessageSquare, FileText, X, Send, MoreVertical, Calendar, Clock, MapPin, AlertCircle } from 'lucide-react'
import { StatusBadge, Modal, ConfirmDialog, LoadingSpinner } from '../../components/ui/index'
import toast from 'react-hot-toast'

export default function AppointmentDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const { socket } = useOutletContext()
  const navigate = useNavigate()
  const [appointment, setAppointment] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('details')
  const [chatMsg, setChatMsg] = useState('')
  const [messages, setMessages] = useState([])
  const [typing, setTyping] = useState(false)
  const [cancelOpen, setCancelOpen] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [cancelReason, setCancelReason] = useState('')
  const chatEndRef = useRef(null)

  useEffect(() => {
    appointmentService.getOne(id)
      .then(r => {
        setAppointment(r.data.data)
        setMessages(r.data.data.chatMessages || [])
      })
      .catch(() => toast.error('Appointment not found'))
      .finally(() => setLoading(false))
  }, [id])

  useEffect(() => {
    if (!socket || !appointment) return
    socket.emit('chat:join', { appointmentId: id })
    socket.on('chat:message', (msg) => setMessages(p => [...p, msg]))
    socket.on('chat:typing', ({ isTyping }) => setTyping(isTyping))
    return () => { socket.off('chat:message'); socket.off('chat:typing') }
  }, [socket, appointment])

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  const sendMessage = () => {
    if (!chatMsg.trim()) return
    const msg = { sender: user._id, senderName: `${user.firstName} ${user.lastName}`, message: chatMsg, messageType: 'text', sentAt: new Date() }
    socket?.emit('chat:message', { appointmentId: id, message: msg })
    setMessages(p => [...p, msg])
    appointmentService.addChatMessage(id, { message: chatMsg }).catch(() => {})
    setChatMsg('')
  }

  const handleCancel = async () => {
    setCancelling(true)
    try {
      await appointmentService.updateStatus(id, { status: 'cancelled', reason: cancelReason })
      setAppointment(p => ({ ...p, status: 'cancelled' }))
      setCancelOpen(false)
      toast.success('Appointment cancelled')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel')
    } finally {
      setCancelling(false)
    }
  }

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner size={32} /></div>
  if (!appointment) return null

  const appt = appointment
  const canCancel = ['pending', 'confirmed'].includes(appt.status)
  const canJoinVideo = appt.status === 'confirmed' && appt.type === 'video' && appt.videoRoomId

  return (
    <div className="max-w-3xl mx-auto space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <Link to="/patient/appointments" className="btn-ghost text-sm">
          <ArrowLeft size={15} />Back
        </Link>
        {canCancel && (
          <button onClick={() => setCancelOpen(true)} className="btn-danger text-sm py-2 px-4">
            Cancel Appointment
          </button>
        )}
      </div>

      {/* Header Card */}
      <div className="card p-5">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center text-white text-lg font-bold flex-shrink-0">
            {getInitials(`${appt.doctor?.user?.firstName} ${appt.doctor?.user?.lastName}`)}
          </div>
          <div className="flex-1">
            <div className="flex items-start justify-between flex-wrap gap-2">
              <div>
                <h1 className="font-display text-xl text-slate-900 dark:text-white">
                  Dr. {appt.doctor?.user?.firstName} {appt.doctor?.user?.lastName}
                </h1>
                <p className="text-sm text-teal-600 dark:text-teal-400">{appt.doctor?.specialization?.[0]}</p>
              </div>
              <StatusBadge status={appt.status} />
            </div>
            <div className="flex flex-wrap gap-4 mt-3 text-sm text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5"><Calendar size={13} />{formatDate(appt.appointmentDate)}</span>
              <span className="flex items-center gap-1.5"><Clock size={13} />{appt.startTime} – {appt.endTime}</span>
              <span className="flex items-center gap-1.5 capitalize">
                {appt.type === 'video' ? <Video size={13} /> : <MapPin size={13} />}{appt.type}
              </span>
            </div>
          </div>
        </div>

        <div className="flex gap-2 mt-4 pt-4 border-t border-slate-100 dark:border-slate-700">
          <span className="text-xs text-slate-400">ID: </span>
          <span className="text-xs font-mono text-slate-600 dark:text-slate-400">{appt.appointmentId}</span>
          <span className="ml-auto text-sm font-semibold text-slate-700 dark:text-slate-300">{formatCurrency(appt.fee)}</span>
          <span className={`badge ${appt.paymentStatus === 'paid' ? 'badge-teal' : 'badge-amber'}`}>{appt.paymentStatus}</span>
        </div>

        {/* Video Join Button */}
        {canJoinVideo && (
          <Link to={`/video/${appt.videoRoomId}`}
            className="flex items-center justify-center gap-2 w-full mt-4 py-3 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-medium text-sm transition-colors shadow-glow-sm animate-pulse-soft">
            <Video size={18} />Join Video Consultation
          </Link>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl w-fit">
        {[{ v: 'details', label: 'Details' }, { v: 'chat', label: 'Chat' }, { v: 'prescription', label: 'Prescription' }].map(({ v, label }) => (
          <button key={v} onClick={() => setActiveTab(v)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === v ? 'bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}>
            {label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'details' && (
        <div className="card p-5 space-y-4 animate-fade-in">
          <div>
            <h3 className="font-semibold text-slate-700 dark:text-slate-300 text-sm mb-2">Reported Symptoms</h3>
            <div className="flex flex-wrap gap-2">
              {appt.symptoms?.map(s => (
                <span key={s} className="px-3 py-1 bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 rounded-full text-xs font-medium">{s}</span>
              ))}
            </div>
          </div>
          {appt.notes && (
            <div>
              <h3 className="font-semibold text-slate-700 dark:text-slate-300 text-sm mb-2">Notes</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">{appt.notes}</p>
            </div>
          )}
          <div>
            <h3 className="font-semibold text-slate-700 dark:text-slate-300 text-sm mb-2">Priority</h3>
            <span className={`badge ${appt.priority === 'emergency' ? 'badge-rose' : appt.priority === 'high' ? 'badge-amber' : 'badge-teal'} capitalize`}>
              {appt.priority}
            </span>
          </div>
          {appt.cancellationReason && (
            <div className="flex gap-2 p-3 bg-rose-50 dark:bg-rose-950/20 rounded-xl">
              <AlertCircle size={16} className="text-rose-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-rose-700 dark:text-rose-300">Cancellation Reason</p>
                <p className="text-xs text-rose-600 dark:text-rose-400 mt-0.5">{appt.cancellationReason}</p>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'chat' && (
        <div className="card overflow-hidden animate-fade-in">
          <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-700 flex items-center gap-2">
            <MessageSquare size={16} className="text-teal-600" />
            <span className="font-medium text-sm text-slate-700 dark:text-slate-300">Chat with Doctor</span>
          </div>
          <div className="h-80 overflow-y-auto p-4 space-y-3 bg-slate-50 dark:bg-slate-900/50">
            {messages.length === 0 && (
              <p className="text-center text-sm text-slate-400 py-8">No messages yet. Start the conversation!</p>
            )}
            {messages.map((msg, i) => {
              const isMe = msg.sender?.toString() === user._id?.toString()
              return (
                <div key={i} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[75%] px-3.5 py-2.5 rounded-2xl text-sm shadow-sm ${isMe ? 'bg-teal-600 text-white rounded-br-sm' : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-sm'}`}>
                    <p>{msg.message}</p>
                    <p className={`text-[10px] mt-1 ${isMe ? 'text-teal-200' : 'text-slate-400'}`}>
                      {new Date(msg.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              )
            })}
            {typing && (
              <div className="flex justify-start">
                <div className="bg-white dark:bg-slate-800 px-4 py-2.5 rounded-2xl rounded-bl-sm shadow-sm">
                  <div className="flex gap-1 items-center">
                    {[0,1,2].map(i => <div key={i} className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />)}
                  </div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
          <div className="p-3 border-t border-slate-100 dark:border-slate-700 flex gap-2">
            <input value={chatMsg} onChange={e => setChatMsg(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && sendMessage()}
              placeholder="Type a message..." className="input-field flex-1 py-2 text-sm" />
            <button onClick={sendMessage} disabled={!chatMsg.trim()} className="btn-primary py-2 px-3">
              <Send size={15} />
            </button>
          </div>
        </div>
      )}

      {activeTab === 'prescription' && (
        <div className="card p-5 animate-fade-in">
          {appt.prescription ? (
            <div className="text-center space-y-3">
              <div className="w-12 h-12 rounded-xl bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center mx-auto">
                <FileText size={22} className="text-teal-600" />
              </div>
              <p className="font-medium text-slate-800 dark:text-slate-200">Prescription Available</p>
              <Link to={`/patient/prescriptions`} className="btn-primary text-sm justify-center">View & Download</Link>
            </div>
          ) : (
            <div className="text-center py-8">
              <FileText size={32} className="text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 text-sm">No prescription yet</p>
              <p className="text-xs text-slate-400 mt-1">Prescription will appear here after consultation</p>
            </div>
          )}
        </div>
      )}

      {/* Cancel Modal */}
      <Modal open={cancelOpen} onClose={() => setCancelOpen(false)} title="Cancel Appointment" maxWidth="max-w-sm">
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
          Are you sure you want to cancel this appointment? This action may affect your refund eligibility.
        </p>
        <div className="mb-4">
          <label className="label">Reason (optional)</label>
          <textarea value={cancelReason} onChange={e => setCancelReason(e.target.value)} rows={3}
            placeholder="Please provide a reason..." className="input-field resize-none text-sm" />
        </div>
        <div className="flex gap-3">
          <button onClick={() => setCancelOpen(false)} className="btn-secondary flex-1 justify-center">Keep</button>
          <button onClick={handleCancel} disabled={cancelling} className="btn-danger flex-1 justify-center">
            {cancelling ? <LoadingSpinner size={16} /> : 'Cancel Appointment'}
          </button>
        </div>
      </Modal>
    </div>
  )
}
