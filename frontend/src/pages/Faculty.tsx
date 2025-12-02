import { useState, useEffect } from 'react'
import { Search, Mail, Building2, Loader2, Phone, GraduationCap, Filter, X } from 'lucide-react'
import api from '../services/api'

interface Faculty {
  id: string
  name: string
  department: string
  email: string
  phone?: string
  profile_photo_url?: string
  professional?: {
    workplace?: string
    designation?: string
    industry?: string
    skills?: string[]
  }
  designation?: string
}

export default function Faculty() {
  const [faculty, setFaculty] = useState<Faculty[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [department, setDepartment] = useState('')
  const [departments, setDepartments] = useState<string[]>([])

  useEffect(() => {
    fetchFaculty()
  }, [search, department])

  useEffect(() => {
    getDepartments()
  }, [])

  const getDepartments = async () => {
    try {
      const response = await api.get('/api/faculty?limit=1000')
      const depts = new Set<string>()
      response.data.forEach((item: any) => {
        if (item.department) depts.add(item.department)
      })
      setDepartments(Array.from(depts).sort())
    } catch (err) {
      console.log('Could not fetch departments')
    }
  }

  const fetchFaculty = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.append('search', search)
      if (department) params.append('department', department)

      const response = await api.get(`/api/faculty?${params}`)
      setFaculty(response.data)
    } catch (err) {
      console.error('Error fetching faculty:', err)
      setFaculty([])
    } finally {
      setLoading(false)
    }
  }

  const clearFilters = () => {
    setSearch('')
    setDepartment('')
  }

  return (
    <div className="min-h-screen bg-sky-50 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
          <div>
            <h1 className="text-4xl font-extrabold text-slate-900 mb-2">Faculty Directory</h1>
            <p className="text-lg text-slate-500">Connect with our dedicated professors and mentors.</p>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white p-2 rounded-2xl shadow-xl shadow-sky-100/50 border border-sky-100 mb-10 sticky top-24 z-30">
          <div className="flex flex-col md:flex-row gap-2">
            
            {/* Search Input */}
            <div className="relative flex-grow group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-slate-400 group-focus-within:text-sky-500 transition-colors" />
              </div>
              <input
                type="text"
                placeholder="Search faculty by name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="block w-full pl-11 pr-4 py-3 bg-slate-50 border-transparent rounded-xl text-slate-900 placeholder-slate-400 focus:bg-white focus:border-sky-500 focus:ring-2 focus:ring-sky-100 transition-all outline-none font-medium"
              />
            </div>

            {/* Department Filter */}
            <div className="relative min-w-[200px]">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Filter className="h-4 w-4 text-slate-500" />
              </div>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="block w-full pl-10 pr-8 py-3 bg-white border border-slate-200 rounded-xl text-slate-700 font-medium focus:border-sky-500 focus:ring-2 focus:ring-sky-100 outline-none appearance-none cursor-pointer hover:bg-slate-50 transition-colors"
              >
                <option value="">All Departments</option>
                {departments.map((dept) => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>

            {/* Clear Button */}
            {(search || department) && (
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

        {/* Faculty Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-10 h-10 animate-spin text-sky-500" />
          </div>
        ) : faculty.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {faculty.map((prof) => (
              <div 
                key={prof.id} 
                className="group bg-white rounded-[2rem] shadow-sm hover:shadow-xl hover:shadow-sky-100 border border-slate-100 hover:border-sky-200 transition-all duration-300 transform hover:-translate-y-1 overflow-hidden flex flex-col"
              >
                {/* Header Decoration */}
                <div className="h-24 bg-gradient-to-r from-sky-400 to-blue-500 relative">
                  <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-black/10 to-transparent"></div>
                </div>

                <div className="px-6 pb-6 -mt-12 flex-1 flex flex-col items-center">
                  {/* Avatar */}
                  <div className="relative mb-4">
                    <div className="w-24 h-24 rounded-full border-4 border-white shadow-md overflow-hidden bg-slate-100 flex items-center justify-center">
                      {prof.profile_photo_url ? (
                        <img 
                          src={prof.profile_photo_url} 
                          alt={prof.name} 
                          className="w-full h-full object-cover" 
                        />
                      ) : (
                        <span className="text-3xl font-bold text-slate-400">{prof.name.charAt(0)}</span>
                      )}
                    </div>
                  </div>

                  {/* Info */}
                  <div className="text-center w-full mb-6">
                    <h3 className="text-xl font-bold text-slate-900 mb-1 group-hover:text-sky-600 transition-colors">
                      {prof.name}
                    </h3>
                    <p className="text-sm font-medium text-slate-500 mb-2">
                      {prof.designation || prof.professional?.designation || 'Faculty Member'}
                    </p>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-sky-50 text-sky-700 text-xs font-bold rounded-full border border-sky-100">
                      <Building2 className="w-3 h-3" />
                      {prof.department}
                    </span>
                  </div>

                  {/* Skills / Expertise */}
                  {prof.professional?.skills && prof.professional.skills.length > 0 && (
                    <div className="w-full mb-6 text-center">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Expertise</p>
                      <div className="flex flex-wrap justify-center gap-2">
                        {prof.professional.skills.slice(0, 3).map((skill, idx) => (
                          <span key={idx} className="px-2 py-1 bg-slate-50 text-slate-600 rounded-md text-xs border border-slate-100">
                            {skill}
                          </span>
                        ))}
                        {prof.professional.skills.length > 3 && (
                          <span className="px-2 py-1 bg-slate-50 text-slate-400 rounded-md text-xs">
                            +{prof.professional.skills.length - 3}
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="mt-auto w-full grid grid-cols-2 gap-3 pt-4 border-t border-slate-50">
                    {prof.email ? (
                      <a
                        href={`mailto:${prof.email}`}
                        className="flex items-center justify-center gap-2 px-4 py-2.5 bg-sky-50 text-sky-600 rounded-xl font-bold text-sm hover:bg-sky-100 transition-colors"
                      >
                        <Mail className="w-4 h-4" /> Email
                      </a>
                    ) : (
                      <button disabled className="flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-50 text-slate-300 rounded-xl font-bold text-sm cursor-not-allowed">
                        <Mail className="w-4 h-4" /> Email
                      </button>
                    )}
                    
                    {prof.phone ? (
                      <a
                        href={`tel:${prof.phone}`}
                        className="flex items-center justify-center gap-2 px-4 py-2.5 border border-slate-200 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-50 hover:text-slate-900 transition-colors"
                      >
                        <Phone className="w-4 h-4" /> Call
                      </a>
                    ) : (
                      <button disabled className="flex items-center justify-center gap-2 px-4 py-2.5 border border-slate-100 text-slate-300 rounded-xl font-bold text-sm cursor-not-allowed">
                        <Phone className="w-4 h-4" /> Call
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-[2rem] border border-dashed border-sky-200 p-16 text-center">
            <div className="mx-auto h-20 w-20 text-sky-200 mb-6 bg-sky-50 rounded-full flex items-center justify-center">
              <GraduationCap size={40} />
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-2">No faculty found</h3>
            <p className="text-slate-500 mb-8 max-w-md mx-auto">
              We couldn't find any faculty members matching your search. Try different keywords or clear filters.
            </p>
            <button 
              onClick={clearFilters}
              className="px-6 py-3 bg-sky-500 text-white font-bold rounded-xl hover:bg-sky-600 transition-colors shadow-lg shadow-sky-200"
            >
              Show All Faculty
            </button>
          </div>
        )}
      </div>
    </div>
  )
}