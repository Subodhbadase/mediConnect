import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { getErrorMessage } from '../../utils/helpers'
import { Stethoscope, Eye, EyeOff, ArrowRight, User, Mail, Lock, Phone } from 'lucide-react'
import toast from 'react-hot-toast'

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const defaultRole = params.get('role') || 'patient'

  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', phone: '', role: defaultRole })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [agreed, setAgreed] = useState(false)

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!agreed) { toast.error('Please agree to terms'); return }
    if (form.password.length < 8) { toast.error('Password must be at least 8 characters'); return }
    setLoading(true)
    try {
      const user = await register(form)
      toast.success('Account created! Welcome to MediConnect.')
      const redirects = { patient: '/patient', doctor: '/doctor', admin: '/admin' }
      navigate(redirects[user.role] || '/patient')
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex bg-white dark:bg-slate-950">
      {/* Left */}
      <div className="hidden lg:flex lg:w-2/5 bg-gradient-to-br from-slate-900 to-teal-950 flex-col justify-center items-center p-12 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-48 h-48 rounded-full bg-teal-500/10 blur-2xl" />
          <div className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full bg-teal-400/5 blur-3xl" />
        </div>
        <div className="relative text-white text-center">
          <div className="w-14 h-14 rounded-2xl bg-teal-500/20 border border-teal-500/30 flex items-center justify-center mx-auto mb-6">
            <Stethoscope size={28} className="text-teal-400" />
          </div>
          <h2 className="text-3xl font-display mb-3">Join MediConnect</h2>
          <p className="text-slate-400 max-w-xs text-sm leading-relaxed">Your complete healthcare platform. Book doctors, get AI consultation, video calls & more.</p>

          <div className="mt-8 space-y-3">
            {['Free to join, no hidden fees', 'Verified doctors only', 'Secure & HIPAA compliant', 'Cancel or reschedule anytime'].map(item => (
              <div key={item} className="flex items-center gap-2.5 text-sm text-slate-300">
                <div className="w-5 h-5 rounded-full bg-teal-500/20 flex items-center justify-center flex-shrink-0">
                  <svg width="10" height="8" viewBox="0 0 10 8" fill="none"><path d="M1 4L3.5 6.5L9 1" stroke="#2dd4bf" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </div>
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right */}
      <div className="flex-1 flex items-center justify-center px-4 py-8 overflow-y-auto">
        <div className="w-full max-w-md animate-slide-up">
          <div className="lg:hidden flex items-center gap-2 mb-6">
            <Stethoscope size={18} className="text-teal-600" />
            <span className="font-display text-xl text-slate-900 dark:text-white">MediConnect</span>
          </div>

          <h2 className="text-3xl font-display text-slate-900 dark:text-white mb-1">Create account</h2>
          <p className="text-slate-500 dark:text-slate-400 mb-6">Start your healthcare journey today</p>

          {/* Role Toggle */}
          <div className="flex gap-2 mb-6 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
            {[{ value: 'patient', label: '🧑 Patient' }, { value: 'doctor', label: '👨‍⚕️ Doctor' }].map(({ value, label }) => (
              <button key={value} type="button" onClick={() => setForm(p => ({ ...p, role: value }))}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${form.role === value ? 'bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}>
                {label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">First Name</label>
                <div className="relative">
                  <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input value={form.firstName} onChange={set('firstName')} required placeholder="Jane" className="input-field pl-9 text-sm" />
                </div>
              </div>
              <div>
                <label className="label">Last Name</label>
                <input value={form.lastName} onChange={set('lastName')} required placeholder="Doe" className="input-field text-sm" />
              </div>
            </div>

            <div>
              <label className="label">Email</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="email" value={form.email} onChange={set('email')} required placeholder="you@example.com" className="input-field pl-9 text-sm" />
              </div>
            </div>

            <div>
              <label className="label">Phone (optional)</label>
              <div className="relative">
                <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="tel" value={form.phone} onChange={set('phone')} placeholder="+91 98765 43210" className="input-field pl-9 text-sm" />
              </div>
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type={showPass ? 'text' : 'password'} value={form.password} onChange={set('password')} required placeholder="Min 8 characters" className="input-field pl-9 pr-10 text-sm" />
                <button type="button" onClick={() => setShowPass(p => !p)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {/* Password strength */}
              {form.password && (
                <div className="flex gap-1 mt-1.5">
                  {[8, 12, 16].map((len, i) => (
                    <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${form.password.length >= len ? ['bg-rose-400', 'bg-amber-400', 'bg-teal-500'][i] : 'bg-slate-200 dark:bg-slate-700'}`} />
                  ))}
                </div>
              )}
            </div>

            {/* <label className="flex items-start gap-2.5 cursor-pointer">
              <input type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)} className="mt-0.5 w-4 h-4 rounded accent-teal-600" />
              <span className="text-xs text-slate-500 dark:text-slate-400">
                I agree to the{' '}
                <a href="#" className="text-teal-600 hover:underline">Terms of Service</a>{' '}and{' '}
                <a href="#" className="text-teal-600 hover:underline">Privacy Policy</a>
              </span>
            </label> */}
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={agreed}
                onChange={e => setAgreed(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded accent-teal-600"
              />
              <span className="text-xs text-slate-500 dark:text-slate-400">
                I agree to the{' '}
                <Link
                  to="/terms"
                  target="_blank"
                  className="text-teal-600 hover:underline font-medium"
                >
                  Terms of Service
                </Link>
                {' '}and{' '}
                <Link
                  to="/privacy-policy"
                  target="_blank"
                  className="text-teal-600 hover:underline font-medium"
                >
                  Privacy Policy
                </Link>
              </span>
            </label>

            <button type="submit" disabled={loading || !agreed} className="btn-primary w-full justify-center py-3">
              {loading ? (
                <span className="flex items-center gap-2"><svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>Creating account...</span>
              ) : (<>Create Account <ArrowRight size={16} /></>)}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-5">
            Already have an account?{' '}
            <Link to="/login" className="text-teal-600 font-medium hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
