import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, MapPin, DollarSign, Clock, Mail, Share2, Building2, Briefcase, Bookmark } from 'lucide-react'
import api from '../services/api'

interface Job {
  id: string
  _id?: string
  title: string
  company: string
  location: string
  job_type: string
  description: string
  salary_range: string
  department: string
  created_at: string
  posted_by?: string
}

export default function JobDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [job, setJob] = useState<Job | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchJob()
  }, [id])

  const fetchJob = async () => {
    try {
      setLoading(true)
      const response = await api.get(`/api/jobs/${id}`)
      setJob(response.data)
    } catch (err) {
      console.error('Error fetching job:', err)
      setError('Failed to load job details')
    } finally {
      setLoading(false)
    }
  }

  const formatSalaryInRupee = (salary: string) => {
    if (!salary) return 'Not specified'
    if (salary.includes('₹')) return salary
    if (salary.includes('$')) return salary.replace(/\$/g, '₹')
    if (/^\d/.test(salary)) return `₹${salary}`
    return `₹${salary}`
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-sky-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-sky-200 border-t-sky-500 mx-auto mb-4"></div>
          <p className="text-slate-500 font-medium">Loading job details...</p>
        </div>
      </div>
    )
  }

  if (error || !job) {
    return (
      <div className="min-h-screen bg-sky-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-8 shadow-xl max-w-md w-full text-center border border-sky-100">
          <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <Briefcase className="w-8 h-8 text-red-400" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Job Not Found</h2>
          <p className="text-slate-500 mb-6">{error || 'This job posting is no longer available.'}</p>
          <button
            onClick={() => navigate('/jobs')}
            className="px-8 py-3 rounded-xl text-white font-bold bg-sky-500 hover:bg-sky-600 transition-all shadow-lg shadow-sky-200"
          >
            Back to Jobs
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-sky-50 py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-4xl mx-auto">
        {/* Navigation */}
        <button
          onClick={() => navigate('/jobs')}
          className="group flex items-center gap-2 text-slate-500 hover:text-sky-600 mb-8 transition-colors font-medium"
        >
          <div className="bg-white p-2 rounded-lg shadow-sm group-hover:shadow-md transition-all border border-sky-100">
             <ArrowLeft size={20} />
          </div>
          <span>Back to Jobs</span>
        </button>

        <div className="bg-white rounded-[2rem] shadow-xl border border-sky-100 overflow-hidden">
          {/* Header Section */}
          <div className="bg-gradient-to-r from-sky-500 to-sky-600 p-8 md:p-10 text-white relative overflow-hidden">
            {/* Decorative circles */}
            <div className="absolute top-0 right-0 -mr-10 -mt-10 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
            <div className="absolute bottom-0 left-0 -ml-10 -mb-10 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>

            <div className="relative z-10 flex flex-col md:flex-row md:items-start justify-between gap-6">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-white/20 backdrop-blur-md p-2 rounded-lg">
                    <Building2 className="w-6 h-6 text-white" />
                  </div>
                  <span className="font-medium text-sky-50 bg-sky-600/50 px-3 py-1 rounded-full text-sm border border-white/10">
                    {job.company}
                  </span>
                </div>
                <h1 className="text-3xl md:text-4xl font-bold mb-4 leading-tight">{job.title}</h1>
                <div className="flex flex-wrap gap-4 text-sky-50 text-sm font-medium">
                  <div className="flex items-center gap-1.5 bg-black/10 px-3 py-1.5 rounded-full backdrop-blur-sm">
                    <MapPin size={16} />
                    {job.location}
                  </div>
                  <div className="flex items-center gap-1.5 bg-black/10 px-3 py-1.5 rounded-full backdrop-blur-sm">
                    <Briefcase size={16} />
                    {job.department}
                  </div>
                </div>
              </div>

              <div className="flex-shrink-0">
                <span className={`inline-flex items-center px-4 py-2 rounded-xl text-sm font-bold shadow-lg backdrop-blur-md border border-white/20 ${
                  job.job_type === 'Full-time' ? 'bg-white text-sky-600' : 
                  job.job_type === 'Internship' ? 'bg-emerald-50 text-emerald-600' : 
                  'bg-orange-50 text-orange-600'
                }`}>
                  {job.job_type}
                </span>
              </div>
            </div>
          </div>

          {/* Body Content */}
          <div className="p-8 md:p-10">
            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
              <div className="bg-sky-50/50 p-6 rounded-2xl border border-sky-100 flex items-center gap-4">
                <div className="bg-white p-3 rounded-xl shadow-sm text-sky-500">
                  <DollarSign size={24} />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Salary Range</p>
                  <p className="text-lg font-bold text-slate-900">{formatSalaryInRupee(job.salary_range)}</p>
                </div>
              </div>
              <div className="bg-sky-50/50 p-6 rounded-2xl border border-sky-100 flex items-center gap-4">
                <div className="bg-white p-3 rounded-xl shadow-sm text-sky-500">
                  <Clock size={24} />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Posted Date</p>
                  <p className="text-lg font-bold text-slate-900">{new Date(job.created_at).toLocaleDateString()}</p>
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-10">
              {/* Main Description Column */}
              <div className="md:col-span-2 space-y-8">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <div className="w-1.5 h-6 bg-sky-500 rounded-full"></div>
                    About the Position
                  </h2>
                  <div className="prose prose-slate max-w-none text-slate-600 leading-relaxed whitespace-pre-wrap">
                    {job.description}
                  </div>
                </div>
              </div>

              {/* Sidebar Column */}
              <div className="space-y-6">
                <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                  <h3 className="font-bold text-slate-900 mb-4">Posted By</h3>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-sky-100 rounded-full flex items-center justify-center text-sky-600 font-bold">
                       {job.posted_by ? job.posted_by.charAt(0).toUpperCase() : 'A'}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-900">{job.posted_by || 'Alumni Admin'}</p>
                      <p className="text-xs text-slate-500">Recruiter</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                   <button
                    className="w-full py-4 rounded-xl text-white font-bold bg-sky-500 hover:bg-sky-400 transition-all shadow-lg shadow-sky-200 hover:shadow-sky-300 hover:-translate-y-0.5 flex items-center justify-center gap-2"
                  >
                    <Mail size={20} />
                    Apply Now
                  </button>
                  <button
                    className="w-full py-4 rounded-xl border-2 border-slate-200 text-slate-600 font-bold hover:border-sky-200 hover:text-sky-600 hover:bg-sky-50 transition-all flex items-center justify-center gap-2"
                  >
                    <Bookmark size={20} />
                    Save Job
                  </button>
                </div>

                <div className="pt-6 border-t border-slate-100">
                  <p className="text-xs text-center text-slate-400 font-medium mb-4 uppercase tracking-widest">Share this job</p>
                  <div className="flex justify-center gap-2">
                    <button className="p-3 rounded-full bg-slate-50 text-slate-600 hover:bg-blue-50 hover:text-blue-600 transition-colors">
                      <Share2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}