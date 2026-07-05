import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { doctorService } from '../../services/api'
import { useDebounce } from '../../hooks/index'
import { formatCurrency, SPECIALIZATIONS, getInitials } from '../../utils/helpers'
import { Search, SlidersHorizontal, Star, MapPin, Video, Clock, X, ChevronDown } from 'lucide-react'
import { StarRating, EmptyState, LoadingCard, Pagination } from '../../components/ui/index'

export default function SearchDoctors() {
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 })
  const [filters, setFilters] = useState({
    search: '', specialization: '', city: '', minFee: '', maxFee: '',
    minRating: '', availability: '', sortBy: 'rating',
  })

  const debouncedSearch = useDebounce(filters.search)
  const setFilter = (k) => (e) => setFilters(p => ({ ...p, [k]: e.target.value || e }))

  const fetchDoctors = async (page = 1) => {
    setLoading(true)
    try {
      const params = { ...filters, search: debouncedSearch, page, limit: 12 }
      const { data } = await doctorService.search(params)
      setDoctors(data.data || [])
      if (data.pagination) setPagination(data.pagination)
    } catch {}
    finally { setLoading(false) }
  }

  useEffect(() => { fetchDoctors(1) }, [debouncedSearch, filters.specialization, filters.city, filters.sortBy, filters.availability, filters.minRating])

  const clearFilter = (k) => setFilters(p => ({ ...p, [k]: '' }))
  const activeFilters = Object.entries(filters).filter(([k, v]) => v && k !== 'sortBy' && k !== 'search')

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="page-header">
        <h1 className="page-title">Find a Doctor</h1>
        <p className="page-subtitle">{pagination.total > 0 ? `${pagination.total} verified doctors available` : 'Search from our network of verified specialists'}</p>
      </div>

      {/* Search + Filter Bar */}
      <div className="card p-4 space-y-3">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={filters.search} onChange={setFilter('search')} placeholder="Search doctor name, specialization..."
              className="input-field pl-10" />
          </div>
          <button onClick={() => setShowFilters(f => !f)}
            className={`btn-secondary gap-2 ${showFilters ? 'bg-teal-50 border-teal-300 text-teal-700 dark:bg-teal-950/30 dark:border-teal-700 dark:text-teal-300' : ''}`}>
            <SlidersHorizontal size={15} />
            <span className="hidden sm:inline">Filters</span>
            {activeFilters.length > 0 && <span className="badge-teal">{activeFilters.length}</span>}
          </button>
        </div>

        {/* Quick Specialization Filter */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
          {['', 'General Physician', 'Cardiologist', 'Dermatologist', 'Neurologist', 'Pediatrician', 'Orthopedist'].map(spec => (
            <button key={spec} onClick={() => setFilters(p => ({ ...p, specialization: spec }))}
              className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${filters.specialization === spec ? 'bg-teal-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'}`}>
              {spec || 'All'}
            </button>
          ))}
        </div>

        {/* Expanded Filters */}
        {showFilters && (
          <div className="border-t border-slate-100 dark:border-slate-700 pt-3 grid sm:grid-cols-3 lg:grid-cols-5 gap-3 animate-slide-up">
            <div>
              <label className="label text-xs">City</label>
              <input value={filters.city} onChange={setFilter('city')} placeholder="Enter city" className="input-field text-sm" />
            </div>
            <div>
              <label className="label text-xs">Min Fee (₹)</label>
              <input type="number" value={filters.minFee} onChange={setFilter('minFee')} placeholder="0" className="input-field text-sm" />
            </div>
            <div>
              <label className="label text-xs">Max Fee (₹)</label>
              <input type="number" value={filters.maxFee} onChange={setFilter('maxFee')} placeholder="5000" className="input-field text-sm" />
            </div>
            <div>
              <label className="label text-xs">Min Rating</label>
              <select value={filters.minRating} onChange={setFilter('minRating')} className="input-field text-sm">
                <option value="">Any</option>
                {[4.5, 4, 3.5, 3].map(r => <option key={r} value={r}>⭐ {r}+</option>)}
              </select>
            </div>
            <div>
              <label className="label text-xs">Availability</label>
              <select value={filters.availability} onChange={setFilter('availability')} className="input-field text-sm">
                <option value="">All types</option>
                <option value="video">Video consult</option>
              </select>
            </div>
          </div>
        )}

        {/* Active filter chips */}
        {activeFilters.length > 0 && (
          <div className="flex gap-2 flex-wrap">
            {activeFilters.map(([k, v]) => (
              <span key={k} className="flex items-center gap-1 px-2.5 py-1 bg-teal-50 dark:bg-teal-950/30 text-teal-700 dark:text-teal-300 rounded-full text-xs font-medium">
                {k}: {v}
                <button onClick={() => clearFilter(k)}><X size={11} /></button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Sort */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{loading ? 'Searching...' : `${pagination.total} doctors found`}</p>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">Sort:</span>
          <select value={filters.sortBy} onChange={setFilter('sortBy')}
            className="text-sm border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1.5 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-teal-500">
            <option value="rating">Top Rated</option>
            <option value="fee_low">Fee: Low to High</option>
            <option value="fee_high">Fee: High to Low</option>
            <option value="experience">Most Experienced</option>
          </select>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3,4,5,6].map(i => <LoadingCard key={i} />)}
        </div>
      ) : doctors.length === 0 ? (
        <EmptyState icon={Search} title="No doctors found"
          description="Try adjusting your filters or search terms"
          action={<button onClick={() => setFilters({ search:'',specialization:'',city:'',minFee:'',maxFee:'',minRating:'',availability:'',sortBy:'rating'})} className="btn-secondary text-sm">Clear Filters</button>} />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {doctors.map(doctor => (
            <DoctorCard key={doctor._id} doctor={doctor} />
          ))}
        </div>
      )}

      <Pagination page={pagination.page} pages={pagination.pages} onPageChange={fetchDoctors} />
    </div>
  )
}

function DoctorCard({ doctor }) {
  const user = doctor.user
  return (
    <div className="card-hover p-5">
      <div className="flex items-start gap-3 mb-4">
        <div className="relative flex-shrink-0">
          {user?.avatar ? (
            <img src={user.avatar} className="w-14 h-14 rounded-2xl object-cover" alt="" />
          ) : (
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center text-white text-lg font-bold">
              {getInitials(`${user?.firstName} ${user?.lastName}`)}
            </div>
          )}
          {doctor.isOnline && (
            <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-green-500 border-2 border-white dark:border-slate-800" title="Online" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-slate-800 dark:text-slate-200 truncate">
            Dr. {user?.firstName} {user?.lastName}
          </h3>
          <p className="text-xs text-teal-600 dark:text-teal-400 truncate">{doctor.specialization?.[0]}</p>
          <div className="flex items-center gap-1 mt-1">
            <StarRating rating={doctor.rating} size={12} />
            <span className="text-xs text-slate-400">({doctor.totalReviews})</span>
          </div>
        </div>
      </div>

      <div className="space-y-1.5 mb-4">
        {doctor.clinicAddress?.city && (
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <MapPin size={12} />{doctor.clinicAddress.city}
          </div>
        )}
        <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <Clock size={12} />{doctor.experience} years experience
        </div>
        {doctor.videoConsultationAvailable && (
          <div className="flex items-center gap-1.5 text-xs text-teal-600 dark:text-teal-400">
            <Video size={12} />Video consultation available
          </div>
        )}
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-700">
        <div>
          <p className="text-xs text-slate-400">Consultation fee</p>
          <p className="font-semibold text-slate-800 dark:text-slate-200">{formatCurrency(doctor.consultationFee)}</p>
        </div>
        <Link to={`/patient/doctors/${doctor._id}`} className="btn-primary text-xs py-2 px-4">Book Now</Link>
      </div>
    </div>
  )
}
