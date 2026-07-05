import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { aiService } from '../../services/api'
import { getErrorMessage, getUrgencyColor, formatDate } from '../../utils/helpers'
import { Brain, Send, Plus, Trash2, AlertCircle, Stethoscope, Sparkles, RefreshCw, ChevronRight } from 'lucide-react'
import { LoadingSpinner } from '../../components/ui/index'
import toast from 'react-hot-toast'

const DISCLAIMER = "⚠️ MediAssist is an AI tool for informational purposes only. It does not provide medical diagnoses or replace professional medical advice. Always consult a qualified doctor for health decisions."

const QUICK_PROMPTS = [
  'I have a fever and headache for 2 days',
  'Experiencing chest pain and shortness of breath',
  'Skin rash appeared suddenly, very itchy',
  'Back pain that radiates to my leg',
  'Feeling extremely tired and losing weight',
]

export default function AIConsultation() {
  const [sessions, setSessions] = useState([])
  const [activeSession, setActiveSession] = useState(null)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [historyLoading, setHistoryLoading] = useState(true)
  const [urgency, setUrgency] = useState(null)
  const [specializations, setSpecializations] = useState([])
  const messagesEndRef = useRef(null)

  useEffect(() => {
    aiService.getHistory()
      .then(r => setSessions(r.data.data || []))
      .catch(() => {})
      .finally(() => setHistoryLoading(false))
  }, [])

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  const startNewChat = () => {
    setActiveSession(null)
    setMessages([{ role: 'assistant', content: "Hello! I'm MediAssist, your AI health assistant. 👋\n\nDescribe your symptoms and I'll help you understand possible causes and recommend the right specialist.\n\n" + DISCLAIMER, isIntro: true }])
    setUrgency(null)
    setSpecializations([])
  }

  const loadSession = async (session) => {
    setActiveSession(session.sessionId)
    const msgs = (session.messages || []).filter(m => m.role !== 'system')
    setMessages(msgs.length > 0 ? msgs : [{ role: 'assistant', content: DISCLAIMER, isIntro: true }])
    setUrgency(session.urgencyLevel)
    setSpecializations(session.recommendedSpecialization || [])
  }

  const sendMessage = async (text = input) => {
    if (!text.trim() || loading) return
    setInput('')

    if (messages.length === 0) startNewChat()

    const userMsg = { role: 'user', content: text }
    setMessages(p => [...p, userMsg])
    setLoading(true)

    try {
      const { data } = await aiService.chat({ message: text, sessionId: activeSession })
      const aiMsg = { role: 'assistant', content: data.data.message }
      setMessages(p => [...p, aiMsg])
      if (!activeSession) setActiveSession(data.data.sessionId)
      if (data.data.urgencyLevel) setUrgency(data.data.urgencyLevel)
      if (data.data.recommendedSpecialization?.length) setSpecializations(data.data.recommendedSpecialization)

      // Refresh history
      aiService.getHistory().then(r => setSessions(r.data.data || [])).catch(() => {})
    } catch (err) {
      toast.error(getErrorMessage(err))
      setMessages(p => [...p, { role: 'assistant', content: 'I apologize, I encountered an error. Please try again.', isError: true }])
    } finally {
      setLoading(false)
    }
  }

  const deleteSession = async (e, sessionId) => {
    e.stopPropagation()
    await aiService.deleteSession(sessionId)
    setSessions(p => p.filter(s => s.sessionId !== sessionId))
    if (activeSession === sessionId) startNewChat()
  }

  useEffect(() => { startNewChat() }, [])

  return (
    <div className="flex h-[calc(100vh-7rem)] gap-4 animate-fade-in">

      {/* Sidebar */}
      <div className="hidden lg:flex flex-col w-64 flex-shrink-0">
        <div className="card flex-1 flex flex-col overflow-hidden">
          <div className="p-3 border-b border-slate-100 dark:border-slate-700">
            <button onClick={startNewChat}
              className="btn-primary w-full justify-center text-sm py-2.5">
              <Plus size={15} />New Consultation
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-2">
            {historyLoading ? (
              <div className="flex justify-center py-6"><LoadingSpinner /></div>
            ) : sessions.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">No previous sessions</p>
            ) : (
              sessions.map(session => (
                <div key={session.sessionId}
                  onClick={() => loadSession(session)}
                  className={`group flex items-start gap-2 p-2.5 rounded-xl cursor-pointer transition-colors mb-1 ${activeSession === session.sessionId ? 'bg-teal-50 dark:bg-teal-950/30' : 'hover:bg-slate-50 dark:hover:bg-slate-800'}`}>
                  <Brain size={14} className={`flex-shrink-0 mt-0.5 ${activeSession === session.sessionId ? 'text-teal-600' : 'text-slate-400'}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate">
                      {session.messages?.find(m => m.role === 'user')?.content?.slice(0, 30) || 'New session'}...
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5">{formatDate(session.createdAt, 'MMM dd, h:mm a')}</p>
                    {session.urgencyLevel && (
                      <span className={`text-[9px] font-semibold uppercase ${getUrgencyColor(session.urgencyLevel)}`}>
                        {session.urgencyLevel}
                      </span>
                    )}
                  </div>
                  <button onClick={(e) => deleteSession(e, session.sessionId)}
                    className="opacity-0 group-hover:opacity-100 p-1 hover:text-rose-500 transition-all">
                    <Trash2 size={12} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Main Chat */}
      <div className="flex-1 flex flex-col card overflow-hidden">
        {/* Header */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-100 dark:border-slate-700 bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-950/20 dark:to-purple-950/20">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-sm">
            <Brain size={18} className="text-white" />
          </div>
          <div>
            <h2 className="font-semibold text-slate-800 dark:text-slate-200">MediAssist AI</h2>
            <p className="text-xs text-slate-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block" />
              Online — Powered by GPT-4
            </p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            {urgency && (
              <span className={`badge text-xs font-semibold uppercase ${urgency === 'emergency' ? 'badge-rose' : urgency === 'high' ? 'badge-amber' : 'badge-teal'}`}>
                {urgency} urgency
              </span>
            )}
            <button onClick={startNewChat} className="btn-ghost p-2" title="New Chat">
              <RefreshCw size={14} />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50 dark:bg-slate-900/30">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.role === 'assistant' && (
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center mr-2 flex-shrink-0 mt-1">
                  <Sparkles size={12} className="text-white" />
                </div>
              )}
              <div className={`max-w-[80%] ${msg.role === 'user' ? 'order-2' : ''}`}>
                <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
                  msg.role === 'user'
                    ? 'bg-teal-600 text-white rounded-br-sm'
                    : msg.isIntro
                      ? 'bg-gradient-to-br from-violet-50 to-purple-50 dark:from-violet-950/40 dark:to-purple-950/40 text-slate-700 dark:text-slate-300 border border-violet-100 dark:border-violet-900/50 rounded-bl-sm'
                      : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-sm'
                }`}>
                  {msg.content.split('\n').map((line, j) => (
                    <span key={j}>{line}{j < msg.content.split('\n').length - 1 && <br />}</span>
                  ))}
                </div>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
                <Sparkles size={12} className="text-white" />
              </div>
              <div className="bg-white dark:bg-slate-800 px-4 py-3 rounded-2xl rounded-bl-sm shadow-sm">
                <div className="flex gap-1 items-center">
                  {[0,1,2].map(i => <div key={i} className="w-2 h-2 bg-violet-400 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />)}
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Urgency Banner */}
        {urgency && ['high', 'emergency'].includes(urgency) && (
          <div className={`px-4 py-2.5 flex items-center gap-2 text-sm ${urgency === 'emergency' ? 'bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300' : 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300'}`}>
            <AlertCircle size={16} className="flex-shrink-0" />
            <span className="font-medium">{urgency === 'emergency' ? '🚨 Emergency: Please call emergency services immediately!' : '⚠️ High priority: Please consult a doctor today.'}</span>
          </div>
        )}

        {/* Recommended Specializations */}
        {specializations.length > 0 && (
          <div className="px-4 py-2.5 border-t border-slate-100 dark:border-slate-700 flex items-center gap-2 flex-wrap bg-teal-50/50 dark:bg-teal-950/20">
            <span className="text-xs font-semibold text-teal-700 dark:text-teal-300 flex items-center gap-1">
              <Stethoscope size={13} />Recommended specialists:
            </span>
            {specializations.map(spec => (
              <Link key={spec} to={`/patient/doctors?specialization=${encodeURIComponent(spec)}`}
                className="flex items-center gap-1 text-xs text-teal-600 dark:text-teal-400 hover:underline font-medium">
                {spec} <ChevronRight size={11} />
              </Link>
            ))}
          </div>
        )}

        {/* Quick Prompts */}
        {messages.length <= 1 && (
          <div className="px-4 py-2 border-t border-slate-100 dark:border-slate-700">
            <p className="text-[10px] text-slate-400 mb-1.5 font-semibold uppercase">Quick Start</p>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {QUICK_PROMPTS.map(p => (
                <button key={p} onClick={() => sendMessage(p)}
                  className="whitespace-nowrap px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-full text-xs hover:bg-violet-100 hover:text-violet-700 dark:hover:bg-violet-950/30 dark:hover:text-violet-300 transition-colors">
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <div className="p-3 border-t border-slate-100 dark:border-slate-700">
          <div className="flex gap-2">
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() } }}
              placeholder="Describe your symptoms... (Shift+Enter for new line)"
              rows={2}
              className="input-field flex-1 resize-none text-sm py-2.5"
            />
            <button onClick={() => sendMessage()} disabled={!input.trim() || loading}
              className="btn-primary px-4 self-end">
              {loading ? <LoadingSpinner size={16} /> : <Send size={16} />}
            </button>
          </div>
          <p className="text-[10px] text-slate-400 mt-1.5 text-center">
            AI responses are for informational purposes only. Not a substitute for medical diagnosis.
          </p>
        </div>
      </div>
    </div>
  )
}
