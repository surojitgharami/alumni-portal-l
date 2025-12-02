import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../App'
import api from '../services/api'
import { 
  ArrowLeft, Loader2, AlertCircle, CheckCircle, 
  Briefcase, MapPin, Building2, DollarSign, Globe, FileText 
} from 'lucide-react'

const JOB_TYPES = [
  { value: 'full-time', label: 'Full Time' },
  { value: 'part-time', label: 'Part Time' },
  { value: 'contract', label: 'Contract' },
  { value: 'internship', label: 'Internship' }
]

export default function JobCreate() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const [form, setForm] = useState({
    title: '',
    company: '',
    description: '',
    location: '',
    job_type: 'full-time',
    salary_range: '',
    application_link: ''
  })

  const canPostJob = user?.role === 'alumni' && user?.membership_status === 'active'

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setError('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!canPostJob) {
      setError('Only alumni with active membership can post jobs')
      return
    }

    setLoading(true)
    setError('')

    try {
      await api.post('/api/jobs', {
        title: form.title,
        company: form.company,
        description: form.description,
        location: form.location,
        job_type: form.job_type,
        salary_range: form.salary_range || null,
        application_link: form.application_link || null
      })
      
      setSuccess(true)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to create job posting')
    } finally {
      setLoading(false)
    }
  }

  if (!canPostJob) {
    return (
      <div className="min-h-screen bg-sky-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-[2rem] shadow-xl p-10 text-center max-w-lg w-full border border-sky-100">
          <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-red-500" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">Access Restricted</h3>
          <p className="text-slate-500 mb-6 leading-relaxed">
            {user?.role === 'student' 
              ? 'Students cannot post jobs. This feature is exclusive to alumni with active membership.'
              : 'You need an active membership to share opportunities with the community.'}
          </p>
          <button 
            onClick={() => navigate('/jobs')} 
            className="px-6 py-3 bg-sky-500 text-white rounded-xl font-bold hover:bg-sky-600 transition-all shadow-lg shadow-sky-200"
          >
            Back to Jobs
          </button>
        </div>
      </div>
    )
  }

  if (success) {
    return (
      <div className="min-h-screen bg-sky-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-[2rem] shadow-xl p-10 text-center max-w-lg w-full border border-sky-100 animate-in zoom-in duration-300">
          <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-emerald-500" />
          </div>
          <h3 className="text-2xl font-bold text-slate-900 mb-2">Job Posted Successfully!</h3>
          <p className="text-slate-500 mb-8">
            Your job posting has been submitted and is currently pending admin approval. It will be live once verified.
          </p>
          <div className="flex gap-4 justify-center">
            <button 
              onClick={() => navigate('/jobs')} 
              className="px-6 py-3 bg-white border border-slate-200 text-slate-700 rounded-xl font-bold hover:bg-slate-50 transition-colors"
            >
              View All Jobs
            </button>
            <button 
              onClick={() => {
                setSuccess(false)
                setForm({
                  title: '',
                  company: '',
                  description: '',
                  location: '',
                  job_type: 'full-time',
                  salary_range: '',
                  application_link: ''
                })
              }} 
              className="px-6 py-3 bg-sky-500 text-white rounded-xl font-bold hover:bg-sky-600 transition-all shadow-lg shadow-sky-200"
            >
              Post Another
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-sky-50 font-sans py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate('/jobs')}
            className="p-2 bg-white border border-sky-100 rounded-xl text-slate-500 hover:text-sky-600 hover:shadow-md transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Post a Job Opportunity</h1>
            <p className="text-slate-500 text-sm">Share openings with your alumni network</p>
          </div>
        </div>

        <div className="bg-white rounded-[2rem] shadow-xl shadow-sky-100/50 border border-sky-100 overflow-hidden">
          
          {/* Form Header Decoration */}
          <div className="h-2 w-full bg-gradient-to-r from-sky-400 to-blue-500"></div>

          <div className="p-8 md:p-10">
            {error && (
              <div className="mb-8 p-4 bg-red-50 border border-red-100 rounded-xl flex items-center gap-3 text-red-600">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <p className="text-sm font-medium">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-8">
              
              {/* Basic Info Section */}
              <div className="space-y-6">
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2 pb-2 border-b border-sky-50">
                  <Briefcase className="w-5 h-5 text-sky-500" /> Job Details
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-bold text-slate-700 mb-2">Job Title <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      name="title"
                      value={form.title}
                      onChange={handleChange}
                      placeholder="e.g. Senior Software Engineer"
                      className="w-full px-4 py-3 bg-sky-50 border border-sky-100 rounded-xl focus:ring-2 focus:ring-sky-500 focus:bg-white focus:border-transparent transition-all outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Company Name <span className="text-red-500">*</span></label>
                    <div className="relative">
                      <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <input
                        type="text"
                        name="company"
                        value={form.company}
                        onChange={handleChange}
                        placeholder="Company Name"
                        className="w-full pl-12 pr-4 py-3 bg-sky-50 border border-sky-100 rounded-xl focus:ring-2 focus:ring-sky-500 focus:bg-white focus:border-transparent transition-all outline-none"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Job Type <span className="text-red-500">*</span></label>
                    <div className="relative">
                      <select
                        name="job_type"
                        value={form.job_type}
                        onChange={handleChange}
                        className="w-full px-4 py-3 bg-sky-50 border border-sky-100 rounded-xl focus:ring-2 focus:ring-sky-500 focus:bg-white focus:border-transparent transition-all outline-none appearance-none cursor-pointer"
                        required
                      >
                        {JOB_TYPES.map(type => (
                          <option key={type.value} value={type.value}>{type.label}</option>
                        ))}
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Job Description <span className="text-red-500">*</span></label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Describe the role, responsibilities, and requirements..."
                    rows={6}
                    className="w-full px-4 py-3 bg-sky-50 border border-sky-100 rounded-xl focus:ring-2 focus:ring-sky-500 focus:bg-white focus:border-transparent transition-all outline-none resize-none"
                    required
                  />
                </div>
              </div>

              {/* Additional Details Section */}
              <div className="space-y-6">
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2 pb-2 border-b border-sky-50">
                  <FileText className="w-5 h-5 text-sky-500" /> Additional Info
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Location <span className="text-red-500">*</span></label>
                    <div className="relative">
                      <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <input
                        type="text"
                        name="location"
                        value={form.location}
                        onChange={handleChange}
                        placeholder="e.g. Bangalore or Remote"
                        className="w-full pl-12 pr-4 py-3 bg-sky-50 border border-sky-100 rounded-xl focus:ring-2 focus:ring-sky-500 focus:bg-white focus:border-transparent transition-all outline-none"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Salary Range</label>
                    <div className="relative">
                      <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <input
                        type="text"
                        name="salary_range"
                        value={form.salary_range}
                        onChange={handleChange}
                        placeholder="e.g. ₹12-18 LPA"
                        className="w-full pl-12 pr-4 py-3 bg-sky-50 border border-sky-100 rounded-xl focus:ring-2 focus:ring-sky-500 focus:bg-white focus:border-transparent transition-all outline-none"
                      />
                    </div>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-bold text-slate-700 mb-2">Application Link</label>
                    <div className="relative">
                      <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <input
                        type="url"
                        name="application_link"
                        value={form.application_link}
                        onChange={handleChange}
                        placeholder="https://company.com/careers/job-id"
                        className="w-full pl-12 pr-4 py-3 bg-sky-50 border border-sky-100 rounded-xl focus:ring-2 focus:ring-sky-500 focus:bg-white focus:border-transparent transition-all outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Submit Section */}
              <div className="pt-6 border-t border-sky-50">
                <div className="bg-blue-50 text-blue-800 text-sm p-4 rounded-xl mb-6 flex items-start gap-3">
                  <div className="mt-0.5"><CheckCircle className="w-4 h-4" /></div>
                  <p>Your job posting will be reviewed by our admin team before becoming visible to all alumni. Please ensure all details are accurate.</p>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 bg-sky-500 hover:bg-sky-600 text-white font-bold rounded-xl shadow-lg shadow-sky-200 hover:shadow-sky-300 transition-all transform hover:-translate-y-0.5 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Submit Job Posting'}
                </button>
              </div>

            </form>
          </div>
        </div>
      </div>
    </div>
  )
}