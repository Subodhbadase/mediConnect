// ForgotPasswordPage.jsx
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { authService } from '../../services/api'
import { getErrorMessage } from '../../utils/helpers'
import { Mail, ArrowLeft, CheckCircle, Stethoscope } from 'lucide-react'
import toast from 'react-hot-toast'

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await authService.forgotPassword(email)
      setSent(true)
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 px-4">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-2 mb-8">
          <Stethoscope size={20} className="text-teal-600" />
          <span className="font-display text-xl text-slate-900 dark:text-white">MediConnect</span>
        </div>

        {sent ? (
          <div className="card p-8 text-center animate-slide-up">
            <div className="w-14 h-14 rounded-full bg-teal-100 dark:bg-teal-900/40 flex items-center justify-center mx-auto mb-4">
              <CheckCircle size={28} className="text-teal-600" />
            </div>
            <h2 className="text-2xl font-display text-slate-900 dark:text-white mb-2">Check your email</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">We sent a password reset link to <strong>{email}</strong></p>
            <Link to="/login" className="btn-secondary w-full justify-center"><ArrowLeft size={16} />Back to login</Link>
          </div>
        ) : (
          <div className="card p-8 animate-slide-up">
            <h2 className="text-2xl font-display text-slate-900 dark:text-white mb-1">Forgot password?</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">Enter your email and we'll send you a reset link.</p>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Email address</label>
                <div className="relative">
                  <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="you@example.com" className="input-field pl-9" />
                </div>
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>
            </form>
            <Link to="/login" className="flex items-center justify-center gap-1.5 text-sm text-slate-500 hover:text-teal-600 mt-4 transition-colors">
              <ArrowLeft size={14} />Back to login
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

export default ForgotPasswordPage
