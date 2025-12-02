import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import { 
  Briefcase, MapPin, Loader2, Plus, Search, ChevronDown, 
  DollarSign, Clock, Building2, Filter, X, ArrowRight 
} from 'lucide-react'
import { useAuth } from '../App'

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

export default function Jobs() {
  const { user } = useAuth()
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [jobType, setJobType] = useState("All")
  const [location, setLocation] = useState("All")

  useEffect(() => {
    fetchJobs()
  }, [])

  const fetchJobs = async () => {
    try {
      setLoading(true)
      const jobsRes = await api.get('/api/jobs')
      const jobsList = Array.isArray(jobsRes.data) 
        ? jobsRes.data.map((j: any) => ({ ...j, id: j._id || j.id })) 
        : []
      setJobs(jobsList)
    } catch (err) {
      console.error('Failed to load jobs:', err)
      setJobs([])
    } finally {
      setLoading(false)
    }
  }

  const types = useMemo(() => ["All", ...new Set(jobs.map(j => j.job_type))], [jobs])
  const locations = useMemo(() => {
    const locs = ["All", "Remote"]
    jobs.forEach(j => {
      if (j.location !== "Remote") {
        const state = j.location.split(',').pop()?.trim()
        if (state && !locs.includes(state)) locs.push(state)
      }
    })
    return locs
  }, [jobs])

  const filteredJobs = useMemo(() => {
    return jobs.filter(job => {
      const matchesSearch = 
        job.title.toLowerCase().includes(search.toLowerCase()) || 
        job.company.toLowerCase().includes(search.toLowerCase()) ||
        job.description.toLowerCase().includes(search.toLowerCase())
      const matchesType = jobType === "All" || job.job_type === jobType
      const matchesLoc = location === "All" || job.location.includes(location)
      return matchesSearch && matchesType && matchesLoc
    })
  }, [search, jobType, location, jobs])

  const getJobTypeBadgeStyle = (type: string) => {
    switch(type) {
      case 'Full-time': return 'bg-blue-50 text-blue-700 border-blue-100'
      case 'Internship': return 'bg-emerald-50 text-emerald-700 border-emerald-100'
      case 'Contract': return 'bg-amber-50 text-amber-700 border-amber-100'
      default: return 'bg-slate-50 text-slate-700 border-slate-100'
    }
  }

  const getInitials = (company: string) => {
    return company.split(' ').map(w => w[0]).join('').toUpperCase().substring(0, 2)
  }

  const clearFilters = () => {
    setSearch('')
    setJobType('All')
    setLocation('All')
  }

  return (
    <div className="min-h-screen bg-sky-50 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
          <div>
            <h1 className="text-4xl font-extrabold text-slate-900 mb-2">Career Opportunities</h1>
            <p className="text-lg text-slate-500">Find your next role or hire talent from your alumni network.</p>
          </div>
          {user?.role === 'alumni' && (
            <Link
              to="/jobs/create"
              className="px-6 py-3 bg-sky-500 hover:bg-sky-600 text-white font-bold rounded-xl shadow-lg shadow-sky-200 hover:shadow-sky-300 transition-all transform hover:-translate-y-0.5 flex items-center gap-2 whitespace-nowrap"
            >
              <Plus className="w-5 h-5" />
              Post a Job
            </Link>
          )}
        </div>

        {/* Filter Bar */}
        <div className="bg-white p-2 rounded-2xl shadow-xl shadow-sky-100/50 border border-sky-100 mb-10 sticky top-24 z-30">
          <div className="flex flex-col lg:flex-row gap-2">
            
            {/* Search */}
            <div className="relative flex-grow group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-slate-400 group-focus-within:text-sky-500 transition-colors" />
              </div>
              <input
                type="text"
                placeholder="Search by title, company, or keywords..."
                className="block w-full pl-11 pr-4 py-3 bg-slate-50 border-transparent rounded-xl text-slate-900 placeholder-slate-400 focus:bg-white focus:border-sky-500 focus:ring-2 focus:ring-sky-100 transition-all outline-none font-medium"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="flex gap-2 overflow-x-auto pb-2 lg:pb-0 no-scrollbar">
              {/* Job Type Dropdown */}
              <div className="relative min-w-[160px]">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Filter className="h-4 w-4 text-slate-500" />
                </div>
                <select
                  className="block w-full pl-10 pr-8 py-3 bg-white border border-slate-200 rounded-xl text-slate-700 font-medium focus:border-sky-500 focus:ring-2 focus:ring-sky-100 outline-none appearance-none cursor-pointer hover:bg-slate-50 transition-colors"
                  value={jobType}
                  onChange={(e) => setJobType(e.target.value)}
                >
                  {types.map(type => <option key={type} value={type}>{type}</option>)}
                </select>
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                </div>
              </div>

              {/* Location Dropdown */}
              <div className="relative min-w-[160px]">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <MapPin className="h-4 w-4 text-slate-500" />
                </div>
                <select
                  className="block w-full pl-10 pr-8 py-3 bg-white border border-slate-200 rounded-xl text-slate-700 font-medium focus:border-sky-500 focus:ring-2 focus:ring-sky-100 outline-none appearance-none cursor-pointer hover:bg-slate-50 transition-colors"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                >
                  {locations.map(loc => <option key={loc} value={loc}>{loc}</option>)}
                </select>
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                </div>
              </div>

              {/* Clear Filters */}
              {(search || jobType !== "All" || location !== "All") && (
                <button 
                  onClick={clearFilters}
                  className="p-3 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                  title="Clear Filters"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Results Info */}
        <div className="mb-6 flex items-center justify-between px-2">
          <h2 className="font-bold text-slate-800 text-lg">
            Showing <span className="text-sky-600">{filteredJobs.length}</span> active jobs
          </h2>
        </div>

        {/* Jobs List */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 size={40} className="animate-spin text-sky-500" />
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="bg-white rounded-[2rem] border border-dashed border-sky-200 p-16 text-center">
            <div className="mx-auto h-20 w-20 text-sky-200 mb-6 bg-sky-50 rounded-full flex items-center justify-center">
              <Briefcase size={40} />
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-2">No positions found</h3>
            <p className="text-slate-500 mb-8 max-w-md mx-auto">
              We couldn't find any jobs matching your criteria. Try adjusting your filters or check back later.
            </p>
            <button 
              onClick={clearFilters}
              className="px-6 py-3 bg-sky-500 text-white font-bold rounded-xl hover:bg-sky-600 transition-colors shadow-lg shadow-sky-200"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredJobs.map(job => {
              const jobId = job.id || job._id
              return (
                <Link 
                  to={`/jobs/${jobId}`} 
                  key={jobId} 
                  className="group bg-white p-6 rounded-[1.5rem] shadow-sm hover:shadow-xl hover:shadow-sky-100 border border-slate-100 hover:border-sky-200 transition-all duration-300 transform hover:-translate-y-1 block"
                >
                  <div className="flex items-start gap-5">
                    {/* Company Logo Placeholder */}
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-100 to-blue-50 text-sky-600 font-bold text-xl flex items-center justify-center shrink-0 border border-sky-100 group-hover:scale-105 transition-transform">
                      {getInitials(job.company)}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="text-lg font-bold text-slate-900 group-hover:text-sky-600 transition-colors truncate pr-4">
                            {job.title}
                          </h3>
                          <p className="text-slate-500 font-medium flex items-center gap-1.5 mt-1">
                            <Building2 className="w-4 h-4" /> {job.company}
                          </p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getJobTypeBadgeStyle(job.job_type)}`}>
                          {job.job_type}
                        </span>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-3 text-sm text-slate-500">
                        <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                          <MapPin className="w-4 h-4 text-sky-400" />
                          {job.location}
                        </div>
                        <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                          <DollarSign className="w-4 h-4 text-emerald-500" />
                          {job.salary_range}
                        </div>
                        <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                          <Clock className="w-4 h-4 text-amber-500" />
                          {new Date(job.created_at).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-50 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600">
                        {(job.posted_by || job.company).charAt(0).toUpperCase()}
                      </div>
                      <span className="text-xs text-slate-400">
                        Posted by <span className="font-bold text-slate-600">{job.posted_by || 'Alumni'}</span>
                      </span>
                    </div>
                    <span className="text-sm font-bold text-sky-600 flex items-center gap-1 group-hover:gap-2 transition-all">
                      View Details <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}