import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Mail, Phone, MapPin, Briefcase, Building2, Loader2, User, GraduationCap } from 'lucide-react'
import api from '../services/api'

interface Faculty {
  id: string
  name: string
  email: string
  department: string
  phone: string
  profile_photo_url?: string
  professional?: {
    designation?: string
    company?: string
    industry?: string
    skills?: string[]
  }
  bio?: string
  location?: string
}

export default function FacultyDetails() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [faculty, setFaculty] = useState<Faculty | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchFaculty = async () => {
      try {
        const response = await api.get(`/api/faculty/${id}`)
        setFaculty(response.data)
      } catch (err) {
        setError('Failed to load faculty details')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    if (id) {
      fetchFaculty()
    }
  }, [id])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-sky-50">
        <Loader2 className="w-10 h-10 animate-spin text-sky-600" />
      </div>
    )
  }

  if (error || !faculty) {
    return (
      <div className="min-h-screen bg-sky-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-[2rem] p-10 text-center shadow-xl max-w-md w-full border border-sky-100">
          <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <User className="w-8 h-8 text-red-400" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">Profile Not Found</h3>
          <p className="text-slate-500 mb-6">{error || 'The faculty member you are looking for does not exist.'}</p>
          <button 
            onClick={() => navigate('/faculty')} 
            className="px-6 py-3 bg-sky-500 text-white rounded-xl font-bold hover:bg-sky-600 transition-all shadow-lg shadow-sky-200"
          >
            Back to Directory
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-sky-50 font-sans py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        
        {/* Navigation */}
        <button
          onClick={() => navigate('/faculty')}
          className="group flex items-center gap-2 text-slate-500 hover:text-sky-600 mb-6 transition-colors font-bold"
        >
          <div className="bg-white p-2 rounded-xl shadow-sm border border-slate-200 group-hover:border-sky-200 transition-all">
            <ArrowLeft className="w-5 h-5" />
          </div>
          <span>Back to Faculty Directory</span>
        </button>

        <div className="bg-white rounded-[2.5rem] shadow-xl shadow-sky-100/50 border border-sky-100 overflow-hidden relative">
          
          {/* Header Banner */}
          <div className="h-48 bg-gradient-to-r from-sky-500 to-blue-600 relative overflow-hidden">
            <div className="absolute top-0 right-0 -mr-10 -mt-10 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 left-0 -ml-10 -mb-10 w-40 h-40 bg-blue-900/20 rounded-full blur-3xl"></div>
          </div>

          <div className="px-8 pb-10 relative">
            {/* Profile Avatar - Floating */}
            <div className="-mt-24 mb-6 relative inline-block">
              <div className="w-40 h-40 rounded-[2rem] border-4 border-white shadow-2xl overflow-hidden bg-slate-100 flex items-center justify-center relative z-10">
                {faculty.profile_photo_url ? (
                  <img src={faculty.profile_photo_url} alt={faculty.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-5xl font-bold text-slate-400">{faculty.name.charAt(0)}</span>
                )}
              </div>
              <div className="absolute bottom-3 right-3 z-20 bg-emerald-500 w-5 h-5 rounded-full border-2 border-white" title="Active Faculty"></div>
            </div>

            <div className="flex flex-col md:flex-row justify-between items-start gap-6 mb-8 border-b border-sky-50 pb-8">
              <div>
                <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-2">{faculty.name}</h1>
                <p className="text-lg text-slate-500 font-medium mb-4">
                  {faculty.professional?.designation || 'Faculty Member'} • {faculty.department}
                </p>
                <div className="flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-sky-50 text-sky-700 text-sm font-bold rounded-lg border border-sky-100">
                    <Building2 className="w-4 h-4" /> {faculty.department}
                  </span>
                  {faculty.location && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-50 text-slate-600 text-sm font-medium rounded-lg border border-slate-100">
                      <MapPin className="w-4 h-4" /> {faculty.location}
                    </span>
                  )}
                </div>
              </div>
              
              <div className="flex gap-3 w-full md:w-auto">
                {faculty.email && (
                  <a 
                    href={`mailto:${faculty.email}`} 
                    className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-sky-500 text-white font-bold rounded-xl shadow-lg shadow-sky-200 hover:bg-sky-600 hover:shadow-sky-300 transition-all transform hover:-translate-y-0.5"
                  >
                    <Mail className="w-5 h-5" /> Email
                  </a>
                )}
                {faculty.phone && (
                  <a 
                    href={`tel:${faculty.phone}`} 
                    className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-all"
                  >
                    <Phone className="w-5 h-5" /> Call
                  </a>
                )}
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-10">
              
              {/* Left Column: Quick Details */}
              <div className="space-y-6">
                <div className="bg-sky-50/50 rounded-2xl p-6 border border-sky-100">
                  <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <User className="w-4 h-4 text-sky-500" /> Contact Info
                  </h3>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-white rounded-lg text-sky-500 shadow-sm"><Mail className="w-4 h-4" /></div>
                      <div className="overflow-hidden">
                        <p className="text-xs text-slate-400 font-bold uppercase">Email</p>
                        <a href={`mailto:${faculty.email}`} className="text-sm font-medium text-slate-800 hover:text-sky-600 truncate block transition-colors">
                          {faculty.email}
                        </a>
                      </div>
                    </div>
                    {faculty.phone && (
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-white rounded-lg text-sky-500 shadow-sm"><Phone className="w-4 h-4" /></div>
                        <div>
                          <p className="text-xs text-slate-400 font-bold uppercase">Phone</p>
                          <p className="text-sm font-medium text-slate-800">{faculty.phone}</p>
                        </div>
                      </div>
                    )}
                    {faculty.location && (
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-white rounded-lg text-sky-500 shadow-sm"><MapPin className="w-4 h-4" /></div>
                        <div>
                          <p className="text-xs text-slate-400 font-bold uppercase">Location</p>
                          <p className="text-sm font-medium text-slate-800">{faculty.location}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {faculty.professional?.skills && faculty.professional.skills.length > 0 && (
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3">Expertise</h3>
                    <div className="flex flex-wrap gap-2">
                      {faculty.professional.skills.map((skill, index) => (
                        <span key={index} className="px-3 py-1.5 bg-white border border-slate-200 text-slate-600 text-sm font-medium rounded-lg shadow-sm">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column: Detailed Info */}
              <div className="md:col-span-2 space-y-8">
                
                {/* Professional Info */}
                {(faculty.professional?.designation || faculty.professional?.company || faculty.professional?.industry) && (
                  <div>
                    <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                      <Briefcase className="w-5 h-5 text-sky-500" /> Professional Background
                    </h2>
                    <div className="grid sm:grid-cols-2 gap-4">
                      {faculty.professional?.designation && (
                        <div className="p-4 bg-white border border-slate-100 rounded-xl shadow-sm">
                          <p className="text-xs text-slate-400 font-bold uppercase mb-1">Current Role</p>
                          <p className="text-base font-semibold text-slate-900">{faculty.professional.designation}</p>
                        </div>
                      )}
                      {faculty.professional?.company && (
                        <div className="p-4 bg-white border border-slate-100 rounded-xl shadow-sm">
                          <p className="text-xs text-slate-400 font-bold uppercase mb-1">Organization</p>
                          <p className="text-base font-semibold text-slate-900">{faculty.professional.company}</p>
                        </div>
                      )}
                      {faculty.professional?.industry && (
                        <div className="p-4 bg-white border border-slate-100 rounded-xl shadow-sm sm:col-span-2">
                          <p className="text-xs text-slate-400 font-bold uppercase mb-1">Industry Focus</p>
                          <p className="text-base font-semibold text-slate-900">{faculty.professional.industry}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Bio / About */}
                {faculty.bio && (
                  <div>
                    <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                      <GraduationCap className="w-5 h-5 text-sky-500" /> About
                    </h2>
                    <div className="prose prose-slate max-w-none text-slate-600 leading-relaxed bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                      {faculty.bio}
                    </div>
                  </div>
                )}
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  )
}