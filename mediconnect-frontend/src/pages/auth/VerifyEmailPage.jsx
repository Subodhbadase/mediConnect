import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { authService } from '../../services/api'
import { CheckCircle, XCircle, Stethoscope } from 'lucide-react'

export default function VerifyEmailPage() {
  const { token } = useParams()
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    authService.verifyEmail(token)
      .then(() => setStatus('success'))
      .catch(() => setStatus('error'))
  }, [token])

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 px-4">
      <div className="w-full max-w-sm text-center card p-10 animate-slide-up">
        <div className="flex items-center justify-center gap-2 mb-6">
          <Stethoscope size={20} className="text-teal-600" />
          <span className="font-display text-xl">MediConnect</span>
        </div>
        {status === 'loading' && (
          <>
            <div className="w-14 h-14 rounded-full bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center mx-auto mb-4">
              <svg className="animate-spin text-teal-600 w-7 h-7" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
            </div>
            <p className="text-slate-600 dark:text-slate-400">Verifying your email...</p>
          </>
        )}
        {status === 'success' && (
          <>
            <div className="w-14 h-14 rounded-full bg-teal-100 flex items-center justify-center mx-auto mb-4">
              <CheckCircle size={28} className="text-teal-600" />
            </div>
            <h2 className="text-2xl font-display mb-2">Email Verified!</h2>
            <p className="text-slate-500 text-sm mb-6">Your email has been verified successfully.</p>
            <Link to="/login" className="btn-primary w-full justify-center">Go to Login</Link>
          </>
        )}
        {status === 'error' && (
          <>
            <div className="w-14 h-14 rounded-full bg-rose-100 flex items-center justify-center mx-auto mb-4">
              <XCircle size={28} className="text-rose-600" />
            </div>
            <h2 className="text-2xl font-display mb-2">Verification Failed</h2>
            <p className="text-slate-500 text-sm mb-6">The link may be expired or invalid.</p>
            <Link to="/login" className="btn-secondary w-full justify-center">Back to Login</Link>
          </>
        )}
      </div>
    </div>
  )
}
