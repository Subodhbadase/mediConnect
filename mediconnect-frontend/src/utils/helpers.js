import { format, formatDistanceToNow, isToday, isTomorrow, parseISO } from 'date-fns'
import clsx from 'clsx'

export { clsx }

export const cn = (...args) => clsx(...args)

export const formatDate = (date, fmt = 'MMM dd, yyyy') => {
  if (!date) return '—'
  try { return format(typeof date === 'string' ? parseISO(date) : date, fmt) }
  catch { return '—' }
}

export const formatDateTime = (date) => formatDate(date, 'MMM dd, yyyy h:mm a')

export const formatTime = (date) => formatDate(date, 'h:mm a')

export const timeAgo = (date) => {
  if (!date) return ''
  try { return formatDistanceToNow(typeof date === 'string' ? parseISO(date) : date, { addSuffix: true }) }
  catch { return '' }
}

export const formatSmartDate = (date) => {
  if (!date) return '—'
  const d = typeof date === 'string' ? parseISO(date) : date
  if (isToday(d)) return `Today, ${format(d, 'h:mm a')}`
  if (isTomorrow(d)) return `Tomorrow, ${format(d, 'h:mm a')}`
  return format(d, 'MMM dd, h:mm a')
}

export const formatCurrency = (amount, currency = 'INR') => {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency, minimumFractionDigits: 0 }).format(amount)
}

export const getInitials = (name) => {
  if (!name) return '?'
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
}

export const getStatusColor = (status) => {
  const map = {
    pending: 'badge-amber',
    confirmed: 'badge-teal',
    completed: 'badge-green',
    cancelled: 'badge-rose',
    rescheduled: 'badge-slate',
    'no-show': 'badge-rose',
    approved: 'badge-teal',
    under_review: 'badge-amber',
    rejected: 'badge-rose',
    paid: 'badge-teal',
    refunded: 'badge-slate',
    failed: 'badge-rose',
  }
  return map[status] || 'badge-slate'
}

export const getUrgencyColor = (level) => {
  const map = {
    low: 'text-green-600 dark:text-green-400',
    medium: 'text-amber-600 dark:text-amber-400',
    high: 'text-orange-600 dark:text-orange-400',
    emergency: 'text-rose-600 dark:text-rose-400',
  }
  return map[level] || 'text-slate-600'
}

export const truncate = (str, n = 80) => str?.length > n ? str.slice(0, n) + '…' : str

export const capitalize = (s) => s ? s.charAt(0).toUpperCase() + s.slice(1) : ''

export const getErrorMessage = (error) =>
  error?.response?.data?.message || error?.message || 'Something went wrong'

export const generateTimeSlots = (start = '09:00', end = '18:00', duration = 30) => {
  const slots = []
  const [sh, sm] = start.split(':').map(Number)
  const [eh, em] = end.split(':').map(Number)
  let cur = sh * 60 + sm
  const endMin = eh * 60 + em
  while (cur + duration <= endMin) {
    const h = Math.floor(cur / 60)
    const m = cur % 60
    const time = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
    const display = `${h > 12 ? h - 12 : h || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`
    slots.push({ time, display })
    cur += duration
  }
  return slots
}

export const SPECIALIZATIONS = [
  'General Physician', 'Cardiologist', 'Dermatologist', 'Neurologist',
  'Orthopedist', 'Pediatrician', 'Psychiatrist', 'Gynecologist',
  'Ophthalmologist', 'ENT Specialist', 'Gastroenterologist', 'Urologist',
  'Pulmonologist', 'Endocrinologist', 'Oncologist', 'Rheumatologist',
  'Nephrologist', 'Allergist', 'Dentist', 'Physiotherapist',
]

export const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
