import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'
import {
  Stethoscope, Brain, Video, Shield, Star,
  Sun, Moon, ArrowRight, CheckCircle, Users,
  Calendar, Clock, Heart, TrendingUp, Award,
  Activity
} from 'lucide-react'

// ─── Animated Counter ─────────────────────────────────────────
function AnimatedCounter({ target, duration = 2000, suffix = '' }) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (target === 0) return
    const step      = Math.ceil(target / (duration / 16))
    const interval  = setInterval(() => {
      setCount(prev => {
        if (prev + step >= target) {
          clearInterval(interval)
          return target
        }
        return prev + step
      })
    }, 16)
    return () => clearInterval(interval)
  }, [target, duration])

  // Format number with K/M suffix
  const format = (n) => {
    if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M'
    if (n >= 1000)    return (n / 1000).toFixed(1) + 'K'
    return n.toString()
  }

  return <span>{format(count)}{suffix}</span>
}

// ─── Features ─────────────────────────────────────────────────
const FEATURES = [
  { icon: Brain,    title: 'AI Symptom Checker',    desc: 'Get instant insights before booking.',           color: 'from-violet-500 to-purple-600' },
  { icon: Video,    title: 'Video Consultations',   desc: 'Face-to-face with doctors from home.',           color: 'from-teal-500 to-cyan-600'    },
  { icon: Calendar, title: 'Smart Scheduling',      desc: 'Real-time availability and instant booking.',    color: 'from-blue-500 to-indigo-600'  },
  { icon: Shield,   title: 'Secure & Private',      desc: 'End-to-end encrypted consultations.',            color: 'from-emerald-500 to-green-600'},
  { icon: Heart,    title: 'Digital Prescriptions', desc: 'Receive prescriptions instantly after visits.',  color: 'from-rose-500 to-pink-600'    },
  { icon: Clock,    title: '24/7 Availability',     desc: 'Book anytime — emergency consults available.',   color: 'from-amber-500 to-orange-600' },
]

const SPECIALIZATIONS = [
  { name: 'Cardiologist',      emoji: '🫀' },
  { name: 'Neurologist',       emoji: '🧠' },
  { name: 'Dermatologist',     emoji: '✨' },
  { name: 'Pediatrician',      emoji: '👶' },
  { name: 'Orthopedist',       emoji: '🦴' },
  { name: 'Psychiatrist',      emoji: '🧘' },
  { name: 'Gynecologist',      emoji: '🌸' },
  { name: 'General Physician', emoji: '🩺' },
]

const TESTIMONIALS = [
  { name: 'Priya Sharma',   role: 'Software Engineer', avatar: 'PS', rating: 5, text: 'The AI consultation helped me understand my symptoms before I even met the doctor. Incredible experience!' },
  { name: 'Rahul Mehta',    role: 'Business Owner',    avatar: 'RM', rating: 5, text: 'Video call quality is crystal clear. My doctor reviewed my reports in real-time. Highly recommended!'    },
  { name: 'Dr. Anita Singh',role: 'Cardiologist',      avatar: 'AS', rating: 5, text: 'As a doctor, the platform tools are intuitive. The prescription system saves me significant time every day.' },
]

export default function LandingPage() {
  const { dark, toggle } = useTheme()
  const [scrolled, setScrolled] = useState(false)
  const [stats,    setStats]    = useState({
    totalPatients:     0,
    totalDoctors:      0,
    totalAppointments: 0,
    onlineDoctors:     0,
  })
  const [statsLoaded,  setStatsLoaded]  = useState(false)
  const [statsLoading, setStatsLoading] = useState(true)
  const [statsError,   setStatsError]   = useState(false)

  // Scroll detection for navbar
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', fn)
    return () => window.removeEventListener('scroll', fn)
  }, [])

  // Fetch real stats from backend
  useEffect(() => {
    const fetchStats = async () => {
      try {
        setStatsLoading(true)
        const res  = await fetch('/api/users/public-stats')
        const data = await res.json()
        if (data.success) {
          setStats(data.data)
          setStatsLoaded(true)
        }
      } catch (err) {
        console.log('Stats unavailable — using defaults')
        setStatsError(true)
        // Fallback values if backend is down
        setStats({
          totalPatients:     0,
          totalDoctors:      0,
          totalAppointments: 0,
          onlineDoctors:     0,
        })
      } finally {
        setStatsLoading(false)
      }
    }

    fetchStats()

    // Refresh stats every 30 seconds
    const interval = setInterval(fetchStats, 30000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 font-sans">

      {/* ── Navbar ── */}
      <nav className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl shadow-sm border-b border-slate-100 dark:border-slate-800' : ''
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center">
              <Stethoscope size={16} className="text-white" />
            </div>
            <span className="font-display text-xl text-slate-900 dark:text-white">MediConnect</span>
          </div>
          <div className="hidden md:flex items-center gap-6">
            {['Features', 'Doctors', 'How it Works'].map(item => (
              <a key={item}
                href={`#${item.toLowerCase().replace(' ', '-')}`}
                className="text-sm text-slate-600 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 transition-colors">
                {item}
              </a>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button onClick={toggle} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
              {dark
                ? <Sun  size={17} className="text-slate-500" />
                : <Moon size={17} className="text-slate-500" />
              }
            </button>
            <Link to="/login"    className="btn-secondary text-sm py-2 px-4">Sign In</Link>
            <Link to="/register" className="btn-primary   text-sm py-2 px-4">Get Started</Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="pt-28 pb-16 px-4 relative overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-teal-400/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-cyan-400/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-5xl mx-auto text-center relative">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-50 dark:bg-teal-950/50 border border-teal-200 dark:border-teal-800 text-teal-700 dark:text-teal-300 text-xs font-semibold mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-pulse" />
            AI-Powered Healthcare Platform
          </div>

          <h1 className="text-5xl sm:text-6xl md:text-7xl font-display text-slate-900 dark:text-white leading-[1.05] mb-6">
            Healthcare that{' '}
            <span className="text-gradient italic">understands</span>
            <br />you, not just your symptoms
          </h1>

          <p className="text-lg text-slate-500 dark:text-slate-400 max-w-2xl mx-auto mb-10">
            Connect with verified doctors, get AI-powered symptom analysis, and manage your entire health journey — all in one place.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link to="/register" className="btn-primary text-base px-7 py-3 shadow-glow-teal">
              Book a Consultation <ArrowRight size={18} />
            </Link>
            <Link to="/register?role=doctor" className="btn-secondary text-base px-7 py-3">
              Join as Doctor
            </Link>
          </div>

          <div className="flex items-center justify-center gap-6 mt-8">
            {[
              'No hidden fees',
              'Cancel anytime',
              'HIPAA compliant',
            ].map(text => (
              <div key={text} className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
                <CheckCircle size={14} className="text-teal-500" />
                {text}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── LIVE STATS BAR ── */}
      <section className="py-6 px-4 bg-gradient-to-r from-teal-600 to-teal-800">
        <div className="max-w-5xl mx-auto">

          {/* Live indicator */}
          <div className="flex items-center justify-center gap-2 mb-4">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-teal-100 text-xs font-semibold uppercase tracking-wider">
              Live Platform Stats
            </span>
            {statsLoading && (
              <svg className="animate-spin w-3 h-3 text-teal-200" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            )}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

            {/* Total Patients */}
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 text-center border border-white/20 hover:bg-white/20 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center mx-auto mb-2">
                <Users size={20} className="text-white" />
              </div>
              <p className="text-2xl font-display text-white">
                {statsLoading ? (
                  <span className="inline-block w-16 h-7 bg-white/20 rounded animate-pulse" />
                ) : statsError ? (
                  <span className="text-lg">—</span>
                ) : (
                  <AnimatedCounter target={stats.totalPatients} />
                )}
              </p>
              <p className="text-teal-100 text-xs mt-0.5 font-medium">Registered Patients</p>
              {!statsLoading && !statsError && stats.totalPatients > 0 && (
                <p className="text-teal-200 text-[10px] mt-1 flex items-center justify-center gap-1">
                  <TrendingUp size={9} />
                  Active users
                </p>
              )}
            </div>

            {/* Total Doctors */}
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 text-center border border-white/20 hover:bg-white/20 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center mx-auto mb-2">
                <Stethoscope size={20} className="text-white" />
              </div>
              <p className="text-2xl font-display text-white">
                {statsLoading ? (
                  <span className="inline-block w-16 h-7 bg-white/20 rounded animate-pulse" />
                ) : statsError ? (
                  <span className="text-lg">—</span>
                ) : (
                  <AnimatedCounter target={stats.totalDoctors} />
                )}
              </p>
              <p className="text-teal-100 text-xs mt-0.5 font-medium">Verified Doctors</p>
              {!statsLoading && !statsError && stats.onlineDoctors > 0 && (
                <p className="text-green-300 text-[10px] mt-1 flex items-center justify-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                  {stats.onlineDoctors} online now
                </p>
              )}
            </div>

            {/* Consultations */}
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 text-center border border-white/20 hover:bg-white/20 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center mx-auto mb-2">
                <Calendar size={20} className="text-white" />
              </div>
              <p className="text-2xl font-display text-white">
                {statsLoading ? (
                  <span className="inline-block w-16 h-7 bg-white/20 rounded animate-pulse" />
                ) : statsError ? (
                  <span className="text-lg">—</span>
                ) : (
                  <AnimatedCounter target={stats.totalAppointments} />
                )}
              </p>
              <p className="text-teal-100 text-xs mt-0.5 font-medium">Consultations Done</p>
            </div>

            {/* Satisfaction */}
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 text-center border border-white/20 hover:bg-white/20 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center mx-auto mb-2">
                <Award size={20} className="text-white" />
              </div>
              <p className="text-2xl font-display text-white">98%</p>
              <p className="text-teal-100 text-xs mt-0.5 font-medium">Satisfaction Rate</p>
              <p className="text-teal-200 text-[10px] mt-1 flex items-center justify-center gap-1">
                <Star size={9} className="fill-amber-300 text-amber-300" />
                4.9 / 5 rating
              </p>
            </div>

          </div>

          {/* Error message */}
          {statsError && (
            <p className="text-center text-teal-200 text-xs mt-3">
              ⚠️ Live stats unavailable — start the backend server to see real counts
            </p>
          )}
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" className="py-20 px-4 bg-slate-50 dark:bg-slate-900/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-display text-slate-900 dark:text-white mb-3">
              Everything you need in one platform
            </h2>
            <p className="text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
              From AI consultations to video calls, digital prescriptions to secure payments.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className="card-hover p-6 group">
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center mb-4 shadow-sm group-hover:scale-110 transition-transform duration-200`}>
                  <Icon size={22} className="text-white" />
                </div>
                <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-1.5">{title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Specializations ── */}
      <section id="doctors" className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-display text-slate-900 dark:text-white mb-3">
              Top specializations available
            </h2>
            <p className="text-slate-500 dark:text-slate-400">
              Verified doctors across all major medical fields.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {SPECIALIZATIONS.map(({ name, emoji }) => (
              <Link to="/register" key={name} className="card-hover p-5 text-center group">
                <div className="text-3xl mb-3 group-hover:scale-110 transition-transform duration-200">
                  {emoji}
                </div>
                <p className="font-semibold text-slate-800 dark:text-slate-200 text-sm">{name}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section id="how-it-works" className="py-20 px-4 bg-slate-50 dark:bg-slate-900/50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-display text-slate-900 dark:text-white mb-3">
              Get started in 3 simple steps
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { num: '01', title: 'Create Account',     desc: 'Sign up free and complete your health profile in minutes.'                   },
              { num: '02', title: 'Find Your Doctor',   desc: 'Browse specialists, read reviews, and check real-time availability.'         },
              { num: '03', title: 'Start Consultation', desc: 'Video call, chat, or in-person — your health, your choice.'                  },
            ].map(({ num, title, desc }) => (
              <div key={num} className="text-center">
                <div className="w-14 h-14 rounded-2xl bg-teal-600 text-white font-display text-xl flex items-center justify-center mx-auto mb-4 shadow-glow-sm">
                  {num}
                </div>
                <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-2">{title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-display text-slate-900 dark:text-white mb-3">
              Loved by patients & doctors
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            {TESTIMONIALS.map(({ name, role, avatar, text, rating }) => (
              <div key={name} className="card p-6">
                <div className="flex gap-0.5 mb-4">
                  {Array.from({ length: rating }, (_, i) => (
                    <Star key={i} size={14} className="text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed italic mb-5">
                  "{text}"
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center text-white text-xs font-bold">
                    {avatar}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{name}</p>
                    <p className="text-xs text-slate-400">{role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-teal-600 to-teal-800 p-10 md:p-14 text-center">
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-white rounded-full translate-y-1/2 -translate-x-1/2" />
            </div>
            <h2 className="text-3xl md:text-4xl font-display text-white mb-4 relative">
              Join{' '}
              {statsLoaded && stats.totalPatients > 0
                ? <span className="underline decoration-teal-300">{stats.totalPatients.toLocaleString()}+</span>
                : 'thousands of'
              }{' '}
              patients who trust MediConnect
            </h2>
            <p className="text-teal-100 mb-8 relative">
              {statsLoaded && stats.totalDoctors > 0
                ? `Connect with ${stats.totalDoctors} verified doctors today.`
                : 'Your complete healthcare platform.'
              }
            </p>
            <Link to="/register"
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-white text-teal-700 rounded-xl font-semibold hover:bg-teal-50 transition-colors shadow-lg relative">
              Create Free Account <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="py-10 px-4 border-t border-slate-100 dark:border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Stethoscope size={18} className="text-teal-600" />
            <span className="font-display text-slate-700 dark:text-slate-300">MediConnect</span>
          </div>
          <p className="text-xs text-slate-400">
            © 2025 MediConnect. Not a substitute for professional medical advice.
          </p>
          <div className="flex gap-4">
            {['Privacy', 'Terms', 'Contact'].map(item => (
              <a key={item} href="#" className="text-xs text-slate-400 hover:text-teal-600 transition-colors">
                {item}
              </a>
            ))}
          </div>
        </div>
      </footer>

    </div>
  )
}