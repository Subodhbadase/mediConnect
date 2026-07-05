// Admin Users Page
import { useState, useEffect } from 'react'
import { adminService } from '../../services/api'
import { formatDate, getInitials } from '../../utils/helpers'
import { Users, Search, UserX, ShieldCheck, Mail } from 'lucide-react'
import { StatusBadge, EmptyState, LoadingCard, TabBar } from '../../components/ui/index'
import toast from 'react-hot-toast'

export function AdminUsers() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('')

  useEffect(() => {
    setLoading(true)
    adminService.getUsers({ search, role, limit: 50 })
      .then(r => setUsers(r.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [search, role])

  const toggleActive = async (userId, isActive) => {
    try {
      await adminService.updateUser(userId, { isActive: !isActive })
      setUsers(p => p.map(u => u._id === userId ? { ...u, isActive: !u.isActive } : u))
      toast.success(`User ${isActive ? 'deactivated' : 'activated'}`)
    } catch { toast.error('Action failed') }
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="page-title">User Management</h1><p className="page-subtitle">{users.length} users</p></div>
        <div className="flex gap-2">
          <select value={role} onChange={e => setRole(e.target.value)} className="input-field text-sm py-2 w-32">
            <option value="">All Roles</option>
            <option value="patient">Patient</option>
            <option value="doctor">Doctor</option>
            <option value="admin">Admin</option>
          </select>
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search..." className="input-field pl-9 text-sm py-2 w-48" />
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-4 space-y-3">{[1,2,3,4].map(i => <LoadingCard key={i} />)}</div>
        ) : users.length === 0 ? (
          <EmptyState icon={Users} title="No users found" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-700">
                  {['User', 'Role', 'Email', 'Joined', 'Status', 'Actions'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                {users.map(u => (
                  <tr key={u._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                          {getInitials(`${u.firstName} ${u.lastName}`)}
                        </div>
                        <div>
                          <p className="font-medium text-slate-800 dark:text-slate-200">{u.firstName} {u.lastName}</p>
                          <p className="text-xs text-slate-400">{u.phone || '—'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3"><span className="badge-slate capitalize">{u.role}</span></td>
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400 max-w-[180px] truncate">{u.email}</td>
                    <td className="px-4 py-3 text-slate-400 text-xs">{formatDate(u.createdAt)}</td>
                    <td className="px-4 py-3">
                      <span className={u.isActive ? 'badge-teal' : 'badge-rose'}>{u.isActive ? 'Active' : 'Inactive'}</span>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => toggleActive(u._id, u.isActive)}
                        className={`text-xs font-medium px-2.5 py-1 rounded-lg transition-colors ${u.isActive ? 'text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20' : 'text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-950/20'}`}>
                        {u.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminUsers
