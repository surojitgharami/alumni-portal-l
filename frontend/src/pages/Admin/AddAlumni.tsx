import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  Loader2, ArrowLeft, User, Briefcase, MapPin, 
  GraduationCap, Mail, Phone, Building2, CheckCircle, 
  AlertCircle, Lock 
} from 'lucide-react'
import AdminLayout from '../../components/AdminLayout'
import api from '../../services/api'

interface AlumniForm {
  name: string
  email: string
  registration_number: string
  passout_year: string
  department: string
  phone: string
  gender: string
  location: string
  professional_designation: string
  professional_company: string
  professional_industry: string
  bio: string
  profile_photo_url: string
}

export default function AddAlumni() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [createdAlumni, setCreatedAlumni] = useState<Partial<AlumniForm> | null>(null)
  const [tempPassword, setTempPassword] = useState<string>('')
  const [form, setForm] = useState<AlumniForm>({
    name: '',
    email: '',
    registration_number: '',
    passout_year: new Date().getFullYear().toString(),
    department: '',
    phone: '',
    gender: '',
    location: '',
    professional_designation: '',
    professional_company: '',
    professional_industry: '',
    bio: '',
    profile_photo_url: ''
  })

  const departments = [
    'Computer Science',
    'Electronics',
    'Mechanical',
    'Civil',
    'Electrical',
    'Chemical',
    'Aerospace',
    'Biomedical',
    'Information Technology',
    'Business Administration'
  ]

  const currentYear = new Date().getFullYear()
  const years = Array.from({ length: 31 }, (_, i) => {
    if (i === 0) return (currentYear + 1).toString()
    return (currentYear - i + 1).toString()
  }).sort((a, b) => parseInt(b) - parseInt(a))

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (!form.name || !form.email || !form.registration_number || !form.passout_year || !form.department) {
        throw new Error('Name, email, registration number, passout year, and department are required')
      }

      const payload = {
        name: form.name,
        email: form.email,
        registration_number: form.registration_number,
        passout_year: parseInt(form.passout_year),
        department: form.department,
        phone: form.phone || '',
        gender: form.gender || null,
        location: form.location || '',
        professional: {
          designation: form.professional_designation || '',
          company: form.professional_company || '',
          industry: form.professional_industry || ''
        },
        bio: form.bio || '',
        profile_photo_url: form.profile_photo_url || '',
        role: 'alumni'
      }

      const response = await api.post('/api/admin/users', payload)

      setCreatedAlumni(form)
      if (response.data?.temporary_password) {
        setTempPassword(response.data.temporary_password)
      }
      setSuccess(true)
      
      setForm({
        name: '',
        email: '',
        registration_number: '',
        passout_year: currentYear.toString(),
        department: '',
        phone: '',
        gender: '',
        location: '',
        professional_designation: '',
        professional_company: '',
        professional_industry: '',
        bio: '',
        profile_photo_url: ''
      })

      setTimeout(() => {
        navigate('/admin/alumni')
      }, 4000)
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || 'Failed to add alumni')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AdminLayout>
      <div className="min-h-screen bg-sky-50 font-sans p-6 md:p-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <button
              onClick={() => navigate('/admin/dashboard')}
              className="p-2 bg-white border border-sky-100 rounded-xl text-slate-500 hover:text-sky-600 hover:shadow-md transition-all"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Add Alumni Member</h1>
              <p className="text-slate-500 text-sm">Create a new profile manually</p>
            </div>
          </div>

          {success ? (
            <div className="bg-white rounded-[2rem] p-8 md:p-10 shadow-xl shadow-emerald-100 border border-emerald-100 animate-in fade-in zoom-in duration-300">
              <div className="flex flex-col items-center text-center mb-8">
                <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-4">
                  <CheckCircle className="w-8 h-8 text-emerald-600" />
                </div>
                <h2 className="text-2xl font-bold text-emerald-900">Profile Created Successfully!</h2>
                <p className="text-emerald-600 mt-2">The new alumni member has been added to the database.</p>
              </div>

              <div className="bg-emerald-50/50 rounded-2xl p-6 border border-emerald-100 mb-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="flex items-center gap-3">
                    <div className="bg-white p-2 rounded-lg text-emerald-600 shadow-sm"><User size={18} /></div>
                    <div>
                      <p className="text-xs text-emerald-600 font-bold uppercase">Name</p>
                      <p className="text-slate-900 font-medium">{createdAlumni?.name}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="bg-white p-2 rounded-lg text-emerald-600 shadow-sm"><Mail size={18} /></div>
                    <div>
                      <p className="text-xs text-emerald-600 font-bold uppercase">Email</p>
                      <p className="text-slate-900 font-medium">{createdAlumni?.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="bg-white p-2 rounded-lg text-emerald-600 shadow-sm"><GraduationCap size={18} /></div>
                    <div>
                      <p className="text-xs text-emerald-600 font-bold uppercase">Batch</p>
                      <p className="text-slate-900 font-medium">{createdAlumni?.department} ({createdAlumni?.passout_year})</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="bg-white p-2 rounded-lg text-emerald-600 shadow-sm"><MapPin size={18} /></div>
                    <div>
                      <p className="text-xs text-emerald-600 font-bold uppercase">Location</p>
                      <p className="text-slate-900 font-medium">{createdAlumni?.location || 'Not specified'}</p>
                    </div>
                  </div>
                </div>
              </div>

              {tempPassword && (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 mb-8 flex flex-col md:flex-row items-center gap-6">
                  <div className="bg-amber-100 p-3 rounded-xl text-amber-600">
                    <Lock className="w-6 h-6" />
                  </div>
                  <div className="flex-1 text-center md:text-left">
                    <h3 className="text-amber-900 font-bold mb-1">Temporary Password Generated</h3>
                    <p className="text-amber-700 text-sm">Share this credential securely with the user.</p>
                  </div>
                  <div className="bg-white px-6 py-3 rounded-xl border border-amber-200 shadow-sm">
                    <code className="text-xl font-mono font-bold text-amber-900 tracking-wider">{tempPassword}</code>
                  </div>
                </div>
              )}

              <div className="text-center">
                <p className="text-sm text-slate-400 animate-pulse">Redirecting to alumni list...</p>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-[2rem] shadow-xl shadow-sky-100/50 border border-sky-100 overflow-hidden">
              <form onSubmit={handleSubmit} className="divide-y divide-sky-100">
                {error && (
                  <div className="p-6 bg-red-50 border-b border-red-100 flex items-center gap-3 text-red-700">
                    <AlertCircle className="w-5 h-5 flex-shrink-0" />
                    <p className="text-sm font-medium">{error}</p>
                  </div>
                )}

                {/* Section 1: Academic & Login Info */}
                <div className="p-8">
                  <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                    <GraduationCap className="w-5 h-5 text-sky-500" />
                    Academic Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="md:col-span-2">
                       <label className="block text-sm font-semibold text-slate-700 mb-2">Full Name <span className="text-red-500">*</span></label>
                       <input
                        type="text"
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        placeholder="e.g. Rahul Sharma"
                        className="w-full px-4 py-3 bg-sky-50 border border-sky-100 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all outline-none"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Email Address <span className="text-red-500">*</span></label>
                      <input
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        placeholder="rahul@example.com"
                        className="w-full px-4 py-3 bg-sky-50 border border-sky-100 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all outline-none"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Registration No. <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        name="registration_number"
                        value={form.registration_number}
                        onChange={handleChange}
                        placeholder="REG-202X-XXX"
                        className="w-full px-4 py-3 bg-sky-50 border border-sky-100 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all outline-none"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Department <span className="text-red-500">*</span></label>
                      <div className="relative">
                        <select
                          name="department"
                          value={form.department}
                          onChange={handleChange}
                          className="w-full px-4 py-3 bg-sky-50 border border-sky-100 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all outline-none appearance-none"
                          required
                        >
                          <option value="">Select Department</option>
                          {departments.map(dept => (
                            <option key={dept} value={dept}>{dept}</option>
                          ))}
                        </select>
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Passout Year <span className="text-red-500">*</span></label>
                      <div className="relative">
                        <select
                          name="passout_year"
                          value={form.passout_year}
                          onChange={handleChange}
                          className="w-full px-4 py-3 bg-sky-50 border border-sky-100 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all outline-none appearance-none"
                          required
                        >
                          {years.map(year => (
                            <option key={year} value={year}>{year}</option>
                          ))}
                        </select>
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Section 2: Personal Details */}
                <div className="p-8">
                  <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                    <User className="w-5 h-5 text-sky-500" />
                    Personal Details
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Phone Number</label>
                      <input
                        type="tel"
                        name="phone"
                        value={form.phone}
                        onChange={handleChange}
                        placeholder="+91 98765 43210"
                        className="w-full px-4 py-3 bg-sky-50 border border-sky-100 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Location</label>
                      <input
                        type="text"
                        name="location"
                        value={form.location}
                        onChange={handleChange}
                        placeholder="City, Country"
                        className="w-full px-4 py-3 bg-sky-50 border border-sky-100 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all outline-none"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Gender</label>
                      <div className="relative">
                        <select
                          name="gender"
                          value={form.gender}
                          onChange={handleChange}
                          className="w-full px-4 py-3 bg-sky-50 border border-sky-100 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all outline-none appearance-none"
                        >
                          <option value="">Prefer not to say</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                        </div>
                      </div>
                    </div>

                    <div>
                       <label className="block text-sm font-semibold text-slate-700 mb-2">Photo URL</label>
                       <input
                        type="url"
                        name="profile_photo_url"
                        value={form.profile_photo_url}
                        onChange={handleChange}
                        placeholder="https://"
                        className="w-full px-4 py-3 bg-sky-50 border border-sky-100 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Section 3: Professional Info */}
                <div className="p-8">
                   <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-sky-500" />
                    Professional Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Designation</label>
                      <input
                        type="text"
                        name="professional_designation"
                        value={form.professional_designation}
                        onChange={handleChange}
                        placeholder="e.g. Senior Developer"
                        className="w-full px-4 py-3 bg-sky-50 border border-sky-100 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Company</label>
                      <div className="relative">
                        <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <input
                          type="text"
                          name="professional_company"
                          value={form.professional_company}
                          onChange={handleChange}
                          placeholder="e.g. Google"
                          className="w-full pl-12 pr-4 py-3 bg-sky-50 border border-sky-100 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all outline-none"
                        />
                      </div>
                    </div>
                     <div className="md:col-span-2">
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Bio</label>
                      <textarea
                        name="bio"
                        value={form.bio}
                        onChange={handleChange}
                        rows={3}
                        placeholder="Short professional bio..."
                        className="w-full px-4 py-3 bg-sky-50 border border-sky-100 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all outline-none resize-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Footer Action */}
                <div className="p-8 bg-sky-50/30 flex items-center justify-end gap-4">
                  <button
                    type="button"
                    onClick={() => navigate('/admin/alumni')}
                    className="px-6 py-3 font-semibold text-slate-600 hover:text-slate-800 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-8 py-3 bg-sky-500 hover:bg-sky-600 text-white font-bold rounded-xl shadow-lg shadow-sky-200 hover:shadow-sky-300 transition-all transform hover:-translate-y-0.5 flex items-center gap-2"
                  >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Create Profile'}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}