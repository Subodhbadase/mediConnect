// Patient Profile Page
import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { userService } from '../../services/api'
import { getInitials } from '../../utils/helpers'
import { Camera, Save, Lock, Bell } from 'lucide-react'
import { LoadingSpinner } from '../../components/ui/index'
import toast from 'react-hot-toast'

export function PatientProfile() {
  const { user, updateUser } = useAuth()
  const [form, setForm] = useState({
    firstName: user?.firstName || '', lastName: user?.lastName || '',
    phone: user?.phone || '', dateOfBirth: user?.dateOfBirth?.slice(0, 10) || '',
    gender: user?.gender || '', bloodGroup: user?.bloodGroup || '',
    address: user?.address || { street: '', city: '', state: '', pincode: '' },
  })
  const [saving, setSaving] = useState(false)
  const [activeTab, setActiveTab] = useState('personal')

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }))
  const setAddr = (k) => (e) => setForm(p => ({ ...p, address: { ...p.address, [k]: e.target.value } }))

  const handleSave = async () => {
    setSaving(true)
    try {
      const { data } = await userService.updateProfile(form)
      updateUser(data.data || data.user)
      toast.success('Profile updated!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5 animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">My Profile</h1>
        <p className="page-subtitle">Manage your personal information</p>
      </div>

      {/* Avatar */}
      <div className="card p-5 flex items-center gap-4">
        <div className="relative">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center text-white text-2xl font-bold">
            {getInitials(`${user?.firstName} ${user?.lastName}`)}
          </div>
          <button className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-teal-600 flex items-center justify-center text-white shadow-sm hover:bg-teal-700">
            <Camera size={12} />
          </button>
        </div>
        <div>
          <p className="font-semibold text-slate-800 dark:text-slate-200">{user?.firstName} {user?.lastName}</p>
          <p className="text-sm text-slate-400">{user?.email}</p>
          <span className="badge-teal mt-1">Patient</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl w-fit">
        {['personal', 'medical', 'security'].map(t => (
          <button key={t} onClick={() => setActiveTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize ${activeTab === t ? 'bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}>
            {t}
          </button>
        ))}
      </div>

      <div className="card p-6">
        {activeTab === 'personal' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><label className="label">First Name</label><input value={form.firstName} onChange={set('firstName')} className="input-field" /></div>
              <div><label className="label">Last Name</label><input value={form.lastName} onChange={set('lastName')} className="input-field" /></div>
            </div>
            <div><label className="label">Phone</label><input value={form.phone} onChange={set('phone')} className="input-field" /></div>
            <div><label className="label">Date of Birth</label><input type="date" value={form.dateOfBirth} onChange={set('dateOfBirth')} className="input-field" /></div>
            <div>
              <label className="label">Gender</label>
              <select value={form.gender} onChange={set('gender')} className="input-field">
                <option value="">Select gender</option>
                {['male','female','other'].map(g => <option key={g} value={g} className="capitalize">{g}</option>)}
              </select>
            </div>
            <div>
              <label className="label">City</label>
              <input value={form.address.city} onChange={setAddr('city')} className="input-field" />
            </div>
          </div>
        )}

        {activeTab === 'medical' && (
          <div className="space-y-4">
            <div>
              <label className="label">Blood Group</label>
              <select value={form.bloodGroup} onChange={set('bloodGroup')} className="input-field">
                <option value="">Select blood group</option>
                {['A+','A-','B+','B-','O+','O-','AB+','AB-'].map(bg => <option key={bg}>{bg}</option>)}
              </select>
            </div>
            <p className="text-xs text-slate-400">Additional medical info can be added via the booking form.</p>
          </div>
        )}

        {activeTab === 'security' && (
          <div className="space-y-4">
            <p className="text-sm text-slate-500 dark:text-slate-400">Change your password or manage security settings.</p>
            <div className="flex gap-3 p-4 bg-slate-50 dark:bg-slate-800 rounded-xl">
              <Lock size={18} className="text-slate-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Password</p>
                <p className="text-xs text-slate-400">Use the forgot password flow to reset your password securely.</p>
              </div>
            </div>
          </div>
        )}

        {activeTab !== 'security' && (
          <button onClick={handleSave} disabled={saving} className="btn-primary mt-5">
            {saving ? <LoadingSpinner size={16} /> : <Save size={15} />}
            Save Changes
          </button>
        )}
      </div>
    </div>
  )
}

export default PatientProfile
