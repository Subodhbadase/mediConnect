
// import { Stethoscope, Eye, EyeOff, ArrowRight, Mail, Lock } from 'lucide-react'
import { useState , useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Stethoscope, Eye, EyeOff, ArrowRight, Mail, Lock } from 'lucide-react'
import toast from 'react-hot-toast'


function LiveStatsPanel() {
  const [stats, setStats] = useState({
    totalPatients: 0,
    totalDoctors:  0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/users/public-stats')
      .then(r => r.json())
      .then(data => {
        if (data.success) setStats(data.data)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="mt-10 grid grid-cols-2 gap-3 max-w-xs mx-auto">

      {/* Patients */}
      <div className="bg-white/10 rounded-xl p-3 backdrop-blur-sm text-center">
        {loading ? (
          <div className="h-7 bg-white/20 rounded animate-pulse mb-1" />
        ) : (
          <p className="text-xl font-display text-white">
            {stats.totalPatients > 0
              ? stats.totalPatients.toLocaleString() + '+'
              : '0'
            }
          </p>
        )}
        <p className="text-xs text-teal-200">Patients</p>
      </div>

      {/* Doctors */}
      <div className="bg-white/10 rounded-xl p-3 backdrop-blur-sm text-center">
        {loading ? (
          <div className="h-7 bg-white/20 rounded animate-pulse mb-1" />
        ) : (
          <p className="text-xl font-display text-white">
            {stats.totalDoctors > 0
              ? stats.totalDoctors.toLocaleString() + '+'
              : '0'
            }
          </p>
        )}
        <p className="text-xs text-teal-200">Doctors</p>
        {!loading && stats.onlineDoctors > 0 && (
          <p className="text-[10px] text-green-300 mt-0.5 flex items-center justify-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse inline-block" />
            {stats.onlineDoctors} online
          </p>
        )}
      </div>

      {/* Satisfaction */}
      <div className="bg-white/10 rounded-xl p-3 backdrop-blur-sm text-center">
        <p className="text-xl font-display text-white">98%</p>
        <p className="text-xs text-teal-200">Satisfaction</p>
      </div>

      {/* Support */}
      <div className="bg-white/10 rounded-xl p-3 backdrop-blur-sm text-center">
        <p className="text-xl font-display text-white">24/7</p>
        <p className="text-xs text-teal-200">Support</p>
      </div>

    </div>
  )
}

export default function LoginPage() {
  const { login } = useAuth()
  const navigate   = useNavigate()

  const [form,     setForm]     = useState({ email: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState('')

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }))

  // const handleSubmit = async (e) => {
  //   e.preventDefault()
  //   setError('')
  //   setLoading(true)

  //   try {
  //     const user = await login(form)

  //     console.log('Logged in user:', user) // debug line

  //     toast.success(`Welcome back, ${user.firstName}!`)

  //     // Redirect based on role
  //     if (user.role === 'admin') {
  //       navigate('/admin', { replace: true })
  //     } else if (user.role === 'doctor') {
  //       navigate('/doctor', { replace: true })
  //     } else {
  //       navigate('/patient', { replace: true })
  //     }

  //   } catch (err) {
  //     const msg = err?.response?.data?.message || 'Login failed. Please try again.'
  //     setError(msg)
  //     toast.error(msg)
  //   } finally {
  //     setLoading(false)
  //   }
  // }
  const handleSubmit = async (e) => {
  e.preventDefault()
  setError('')
  setLoading(true)

  console.log('=== LOGIN ATTEMPT ===')
  console.log('Email:', form.email)

  try {
    // Step 1: Call the API directly
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: form.email,
        password: form.password,
      }),
    })

    const data = await response.json()
    console.log('=== API RESPONSE ===')
    console.log('Status:', response.status)
    console.log('Data:', data)
    console.log('User role:', data.user?.role)
    console.log('Access token exists:', !!data.accessToken)

    if (!data.success) {
      setError(data.message || 'Login failed')
      toast.error(data.message || 'Login failed')
      setLoading(false)
      return
    }

    // Step 2: Save tokens
    localStorage.setItem('accessToken',  data.accessToken)
    localStorage.setItem('refreshToken', data.refreshToken)
    console.log('Tokens saved to localStorage')

    // Step 3: Navigate based on role
    console.log('Navigating to role:', data.user.role)

    if (data.user.role === 'admin') {
      console.log('Going to /admin')
      window.location.href = '/admin'
    } else if (data.user.role === 'doctor') {
      console.log('Going to /doctor')
      window.location.href = '/doctor'
    } else {
      console.log('Going to /patient')
      window.location.href = '/patient'
    }

  } catch (err) {
    console.log('=== ERROR ===')
    console.log(err)
    setError('Connection failed. Is the backend running?')
    toast.error('Connection failed')
  } finally {
    setLoading(false)
  }
}

  const fillDemo = (role) => {
    const demos = {
      patient: { email: 'patient@demo.com',  password: 'Demo@1234'  },
      doctor:  { email: 'doctor@demo.com',   password: 'Demo@1234'  },
      admin:   { email: 'admin@mediconnect.com', password: 'Admin@1234' },
    }
    setForm(demos[role])
    setError('')
  }

  return (
    <div className="min-h-screen flex bg-white dark:bg-slate-950">

      {/* ── Left Panel ── */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-teal-600 to-teal-900 relative overflow-hidden flex-col items-center justify-center p-12">
        <div className="absolute inset-0 opacity-10">
          {[...Array(5)].map((_, i) => (
            <div key={i}
              className="absolute rounded-full bg-white animate-float"
              style={{
                width:          `${80 + i * 40}px`,
                height:         `${80 + i * 40}px`,
                top:            `${10 + i * 18}%`,
                left:           `${5  + i * 16}%`,
                animationDelay: `${i * 0.8}s`,
                opacity:        0.3,
              }}
            />
          ))}
        </div>
        <div className="relative text-center text-white">
          <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center mx-auto mb-6">
            <Stethoscope size={32} className="text-white" />
          </div>
          <h1 className="text-4xl font-display mb-3">MediConnect</h1>
          <p className="text-teal-100 text-lg max-w-xs">
            Healthcare reimagined for the digital age
          </p>
          {/* <div className="mt-10 grid grid-cols-2 gap-3 max-w-xs mx-auto">
            {[['50K+','Patients'],['2K+','Doctors'],['98%','Satisfaction'],['24/7','Support']].map(([v, l]) => (
              <div key={l} className="bg-white/10 rounded-xl p-3 backdrop-blur-sm">
                <p className="text-xl font-display">{v}</p>
                <p className="text-xs text-teal-200">{l}</p>
              </div>
            ))}
          </div> */}
          <LiveStatsPanel />
        </div>
      </div>

      {/* ── Right Panel ── */}
      <div className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md animate-slide-up">

          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <Stethoscope size={20} className="text-teal-600" />
            <span className="font-display text-xl text-slate-900 dark:text-white">MediConnect</span>
          </div>

          <h2 className="text-3xl font-display text-slate-900 dark:text-white mb-1">
            Welcome back
          </h2>
          <p className="text-slate-500 dark:text-slate-400 mb-6">
            Sign in to your account
          </p>

          {/* Demo quick-fill buttons */}
          <div className="mb-5">
            <p className="text-xs text-slate-400 mb-2">Quick fill demo accounts:</p>
            <div className="flex gap-2">
              {['patient', 'doctor', 'admin'].map(role => (
                <button
                  key={role}
                  type="button"
                  onClick={() => fillDemo(role)}
                  className="flex-1 px-2 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 hover:border-teal-400 hover:text-teal-600 dark:hover:text-teal-400 transition-all capitalize"
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          {/* Error message */}
          {error && (
            <div className="mb-4 p-3 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 rounded-xl">
              <p className="text-sm text-rose-700 dark:text-rose-300">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label className="label">Email address</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  value={form.email}
                  onChange={set('email')}
                  required
                  placeholder="you@example.com"
                  className="input-field pl-10"
                  autoComplete="email"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="label mb-0">Password</label>
                <Link to="/forgot-password" className="text-xs text-teal-600 hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={form.password}
                  onChange={set('password')}
                  required
                  placeholder="••••••••"
                  className="input-field pl-10 pr-10"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(p => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full justify-center py-3 mt-2 text-base"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Signing in...
                </span>
              ) : (
                <>Sign In <ArrowRight size={16} /></>
              )}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="text-teal-600 font-medium hover:underline">
              Create one free
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}