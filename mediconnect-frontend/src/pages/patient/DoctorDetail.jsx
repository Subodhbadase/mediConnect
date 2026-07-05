import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { doctorService } from '../../services/api'
import { formatCurrency, formatDate, getInitials } from '../../utils/helpers'
import { MapPin, Clock, Video, Globe, Award, ChevronRight, Star, GraduationCap, Briefcase, ArrowLeft } from 'lucide-react'
import { StarRating, LoadingCard } from '../../components/ui/index'

export default function DoctorDetail() {
  const { id } = useParams()
  const [doctor, setDoctor] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('about')

  useEffect(() => {
    doctorService.getProfile(id)
      .then(r => setDoctor(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <div className="space-y-4">{[1,2,3].map(i => <LoadingCard key={i} />)}</div>
  if (!doctor) return <div className="text-center py-20 text-slate-400">Doctor not found</div>

  const user = doctor.user
  const reviews = doctor.reviews || []

  return (
    <div className="max-w-4xl mx-auto space-y-5 animate-fade-in">
      <Link to="/patient/doctors" className="btn-ghost text-sm -ml-2">
        <ArrowLeft size={15} />Back to Doctors
      </Link>

      {/* Profile Card */}
      <div className="card p-6">
        <div className="flex flex-col sm:flex-row gap-5">
          <div className="flex-shrink-0">
            {user?.avatar ? (
              <img src={user.avatar} className="w-24 h-24 rounded-2xl object-cover" alt="" />
            ) : (
              <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center text-white text-3xl font-bold">
                {getInitials(`${user?.firstName} ${user?.lastName}`)}
              </div>
            )}
          </div>
          <div className="flex-1">
            <div className="flex items-start justify-between flex-wrap gap-3">
              <div>
                <h1 className="text-2xl font-display text-slate-900 dark:text-white">Dr. {user?.firstName} {user?.lastName}</h1>
                <p className="text-teal-600 dark:text-teal-400 font-medium">{doctor.specialization?.join(', ')}</p>
                <div className="flex items-center gap-2 mt-1">
                  <StarRating rating={doctor.rating} size={14} />
                  <span className="text-sm text-slate-500">({doctor.totalReviews} reviews)</span>
                </div>
              </div>
              <Link to={`/patient/book/${doctor._id}`} className="btn-primary">
                Book Appointment <ChevronRight size={16} />
              </Link>
            </div>

            <div className="flex flex-wrap gap-x-5 gap-y-2 mt-4">
              <div className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
                <Clock size={14} />{doctor.experience} years experience
              </div>
              {doctor.clinicAddress?.city && (
                <div className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
                  <MapPin size={14} />{doctor.clinicAddress.city}, {doctor.clinicAddress.state}
                </div>
              )}
              {doctor.videoConsultationAvailable && (
                <div className="flex items-center gap-1.5 text-sm text-teal-600 dark:text-teal-400">
                  <Video size={14} />Video Available
                </div>
              )}
              {doctor.languages?.length > 0 && (
                <div className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
                  <Globe size={14} />{doctor.languages.join(', ')}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Fee Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-5 pt-5 border-t border-slate-100 dark:border-slate-700">
          {[
            { label: 'In-Person Consultation', fee: doctor.consultationFee },
            { label: 'Video Consultation', fee: doctor.videoConsultationFee || doctor.consultationFee },
            { label: 'Follow-up Fee', fee: doctor.followUpFee || Math.round(doctor.consultationFee * 0.6) },
          ].map(({ label, fee }) => (
            <div key={label} className="bg-slate-50 dark:bg-slate-800 rounded-xl p-3">
              <p className="text-xs text-slate-400 mb-1">{label}</p>
              <p className="font-semibold text-slate-800 dark:text-slate-200">{formatCurrency(fee)}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl w-fit">
        {['about', 'education', 'reviews'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-all capitalize ${activeTab === tab ? 'bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}>
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="card p-6 animate-fade-in">
        {activeTab === 'about' && (
          <div className="space-y-5">
            {doctor.about && (
              <div>
                <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-2">About</h3>
                <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">{doctor.about}</p>
              </div>
            )}
            {doctor.servicesOffered?.length > 0 && (
              <div>
                <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-3">Services Offered</h3>
                <div className="flex flex-wrap gap-2">
                  {doctor.servicesOffered.map(s => (
                    <span key={s} className="px-3 py-1 bg-teal-50 dark:bg-teal-950/30 text-teal-700 dark:text-teal-300 rounded-full text-xs font-medium">{s}</span>
                  ))}
                </div>
              </div>
            )}
            <div>
              <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-3">Registration</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Reg. No: <span className="font-medium text-slate-700 dark:text-slate-300">{doctor.registrationNumber}</span> — {doctor.registrationCouncil}
              </p>
            </div>
          </div>
        )}

        {activeTab === 'education' && (
          <div className="space-y-5">
            {doctor.education?.length > 0 && (
              <div>
                <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-3 flex items-center gap-2">
                  <GraduationCap size={18} className="text-teal-600" />Education
                </h3>
                <div className="space-y-3">
                  {doctor.education.map((edu, i) => (
                    <div key={i} className="flex gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                      <div className="w-2 h-2 rounded-full bg-teal-500 mt-1.5 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-sm text-slate-800 dark:text-slate-200">{edu.degree}</p>
                        <p className="text-xs text-slate-500">{edu.institution} — {edu.year}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {doctor.workExperience?.length > 0 && (
              <div>
                <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-3 flex items-center gap-2">
                  <Briefcase size={18} className="text-teal-600" />Work Experience
                </h3>
                <div className="space-y-3">
                  {doctor.workExperience.map((exp, i) => (
                    <div key={i} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                      <p className="font-medium text-sm text-slate-800 dark:text-slate-200">{exp.position}</p>
                      <p className="text-xs text-teal-600 dark:text-teal-400">{exp.hospital}</p>
                      <p className="text-xs text-slate-400">{formatDate(exp.from, 'MMM yyyy')} — {exp.isCurrent ? 'Present' : formatDate(exp.to, 'MMM yyyy')}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="space-y-4">
            <div className="flex items-center gap-4 p-4 bg-slate-50 dark:bg-slate-800 rounded-xl">
              <div className="text-center">
                <p className="text-4xl font-display text-slate-900 dark:text-white">{doctor.rating?.toFixed(1)}</p>
                <StarRating rating={doctor.rating} size={16} />
                <p className="text-xs text-slate-400 mt-1">{doctor.totalReviews} reviews</p>
              </div>
            </div>
            {reviews.length === 0 ? (
              <p className="text-center text-slate-400 py-8 text-sm">No reviews yet</p>
            ) : (
              reviews.map(review => (
                <div key={review._id} className="border-b border-slate-100 dark:border-slate-700 last:border-0 pb-4 last:pb-0">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                      {getInitials(`${review.patient?.firstName} ${review.patient?.lastName}`)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{review.patient?.firstName}</p>
                        <StarRating rating={review.rating} size={12} />
                      </div>
                      {review.title && <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mt-1">{review.title}</p>}
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{review.comment}</p>
                      <p className="text-[10px] text-slate-300 dark:text-slate-600 mt-1">{formatDate(review.createdAt)}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  )
}
