import { useState, useEffect } from 'react'
import { Search, Briefcase, Mail, Building2, Loader2, MapPin, Share2, ChevronDown, GraduationCap, Users } from 'lucide-react'
import api from '../../services/api'

interface Alumni {
  id: string
  name: string
  department: string
  passout_year: number
  email: string
  current_company?: string
  current_position?: string
  profile_photo_url?: string
  location?: string
  gender?: string
  professional?: {
    workplace?: string
    designation?: string
    industry?: string
    skills?: string[]
  }
}

// Gender-based avatar generator (Preserved logic)
const getGenderBasedAvatar = (name: string, gender?: string) => {
  const initials = name.split(' ').map(n => n[0]).join('').toUpperCase()
  const femaleNames = ['sarah', 'elena', 'priya', 'emily', 'sophia', 'jessica', 'maria', 'anna', 'lisa', 'rachel']
  const isFemale = gender?.toLowerCase() === 'female' || femaleNames.some(fn => name.toLowerCase().includes(fn))
  
  return {
    initials,
    // Using gray-scale gradients to match the new theme
    bgGradient: isFemale 
      ? 'from-gray-400 to-gray-600' 
      : 'from-gray-600 to-gray-800',
    badge: isFemale ? '👩' : '👨'
  }
}

function AlumniDirectory() {
  const [allAlumni, setAllAlumni] = useState<Alumni[]>([])
  const [displayedAlumni, setDisplayedAlumni] = useState<Alumni[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [search, setSearch] = useState('')
  const [department, setDepartment] = useState('')
  const [passoutYear, setPassoutYear] = useState('')
  const [departments, setDepartments] = useState<string[]>([])
  const [years, setYears] = useState<number[]>([])
  const [displayCount, setDisplayCount] = useState(9)

  const ITEMS_PER_PAGE = 9

  useEffect(() => {
    fetchAlumni()
  }, [search, department, passoutYear])

  useEffect(() => {
    setDisplayCount(9)
    setDisplayedAlumni(allAlumni.slice(0, 9))
  }, [allAlumni])

  useEffect(() => {
    const currentYear = new Date().getFullYear()
    const yearsList = Array.from({ length: 20 }, (_, i) => currentYear - i)
    setYears(yearsList)
    getDepartments()
  }, [])

  const getDepartments = async () => {
    try {
      const response = await api.get('/api/alumni/directory?limit=50000')
      const depts = new Set<string>()
      response.data.forEach((item: any) => {
        if (item.department) depts.add(item.department)
      })
      setDepartments(Array.from(depts).sort())
    } catch (err) {
      console.log('Could not fetch departments')
    }
  }

  const fetchAlumni = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.append('search', search)
      if (department) params.append('department', department)
      if (passoutYear) params.append('passout_year', passoutYear)
      params.append('limit', '50000')

      const response = await api.get(`/api/alumni/directory?${params}`)
      setAllAlumni(response.data)
      setDisplayCount(9)
    } catch (err) {
      console.error('Error fetching alumni:', err)
      setAllAlumni([])
    } finally {
      setLoading(false)
    }
  }

  const loadMore = async () => {
    setLoadingMore(true)
    await new Promise(resolve => setTimeout(resolve, 300))
    const newCount = displayCount + ITEMS_PER_PAGE
    setDisplayCount(newCount)
    setDisplayedAlumni(allAlumni.slice(0, newCount))
    setLoadingMore(false)
  }

  const handleShare = (person: Alumni) => {
    if (navigator.share) {
      navigator.share({
        title: person.name,
        text: `Check out ${person.name} - ${person.current_position || 'Professional'} at ${person.current_company || 'Company'}`,
        url: window.location.href
      })
    }
  }

  const hasMore = displayCount < allAlumni.length

  return (
    <div className="min-h-screen font-sans bg-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Header Section */}
        <div className="mb-10">
          <h1 className="text-4xl font-extrabold text-gray-900 mb-2 tracking-tight drop-shadow-sm">Alumni Directory</h1>
          <p className="text-lg text-gray-600">Reconnect with classmates, find mentors, and expand your professional network.</p>
        </div>

        {/* Filter Component - Square & Heavy Border */}
        <div className="bg-gray-50 p-4 shadow-[0_4px_0px_rgb(0,0,0,0.1)] border-b-4 border-gray-300 mb-10 sticky top-20 z-30">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            
            {/* Search Input */}
            <div className="md:col-span-6 relative">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Search</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400 group-focus-within:text-gray-800" />
                </div>
                <input
                  type="text"
                  placeholder="Search by name, company..."
                  className="block w-full pl-10 pr-3 py-3 border-2 border-gray-200 bg-white placeholder-gray-400 focus:outline-none focus:border-gray-500 focus:ring-0 transition-colors font-medium rounded-none"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            {/* Department Dropdown */}
            <div className="md:col-span-3 relative">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Department</label>
              <div className="relative">
                <select
                  className="block w-full pl-3 pr-10 py-3 border-2 border-gray-200 bg-white focus:outline-none focus:border-gray-500 cursor-pointer appearance-none font-medium rounded-none"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                >
                  <option value="">All Departments</option>
                  {departments.map((dept) => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                  <ChevronDown className="h-4 w-4 text-gray-400" />
                </div>
              </div>
            </div>

            {/* Passout Year Dropdown */}
            <div className="md:col-span-3 relative">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Class Of</label>
              <div className="relative">
                <select
                  className="block w-full pl-3 pr-10 py-3 border-2 border-gray-200 bg-white focus:outline-none focus:border-gray-500 cursor-pointer appearance-none font-medium rounded-none"
                  value={passoutYear}
                  onChange={(e) => setPassoutYear(e.target.value)}
                >
                  <option value="">All Years</option>
                  {years.map((year) => (
                    <option key={year} value={year}>{year}</option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                  <ChevronDown className="h-4 w-4 text-gray-400" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Alumni Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-10 h-10 animate-spin text-gray-800" />
          </div>
        ) : displayedAlumni.length > 0 ? (
          <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {displayedAlumni.map((person) => {
              const avatar = getGenderBasedAvatar(person.name, person.gender)
              return (
                <div key={person.id} className="group bg-gray-50 border-b-8 border-gray-300 shadow-[0_4px_0px_rgb(0,0,0,0.05)] hover:-translate-y-2 hover:shadow-[0_15px_30px_rgba(0,0,0,0.15)] hover:border-gray-400 transition-all duration-300 flex flex-col">
                  
                  {/* Decorative Header */}
                  <div className="h-24 bg-gradient-to-r from-gray-700 to-gray-900 relative overflow-hidden">
                    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20"></div>
                  </div>
                  
                  <div className="p-6 flex flex-col items-center text-center relative -mt-14 flex-1">
                    
                    {/* Profile Image - Square with thick border */}
                    <div className="relative mb-4 group-hover:scale-105 transition-transform duration-300">
                      {person.profile_photo_url ? (
                        <img 
                          src={person.profile_photo_url} 
                          alt={person.name} 
                          className="w-24 h-24 object-cover border-4 border-gray-50 shadow-md bg-white rounded-none" 
                        />
                      ) : (
                        <div className={`w-24 h-24 flex items-center justify-center text-white font-bold text-3xl border-4 border-gray-50 shadow-md bg-gradient-to-br ${avatar.bgGradient} rounded-none`}>
                          {avatar.initials}
                        </div>
                      )}
                      <div className="absolute -bottom-2 -right-2 bg-white p-1.5 border-2 border-gray-100 shadow-sm z-10">
                        <Briefcase size={14} className="text-gray-800" />
                      </div>
                    </div>

                    {/* Name & Role */}
                    <h3 className="text-xl font-extrabold text-gray-900 mb-1">{person.name}</h3>
                    <p className="font-medium text-sm text-gray-600 mb-5 h-10 flex items-center justify-center">
                      {person.current_position || person.professional?.designation || 'Professional'} 
                      {person.current_company || person.professional?.workplace ? ` at ${person.current_company || person.professional?.workplace}` : ''}
                    </p>

                    {/* Details Grid - Square styling */}
                    <div className="w-full grid grid-cols-2 gap-2 text-sm mb-6 border-y border-gray-200 py-4">
                      <div className="flex flex-col items-center border-r border-gray-200">
                        <GraduationCap size={16} className="text-gray-400 mb-1" />
                        <span className="font-bold text-gray-800">{person.passout_year}</span>
                      </div>
                      <div className="flex flex-col items-center">
                        <Users size={16} className="text-gray-400 mb-1" />
                        <span className="font-bold text-gray-800 truncate w-full px-2" title={person.department}>
                          {person.department.split(' ').map(w => w[0]).join('')}
                        </span>
                      </div>
                    </div>

                    {/* Location */}
                    {person.location && (
                      <div className="flex items-center justify-center gap-1.5 text-gray-500 text-sm mb-6 bg-white px-3 py-1 border border-gray-200">
                        <MapPin size={14} />
                        <span className="font-medium">{person.location}</span>
                      </div>
                    )}

                    {/* Skills - Square Pills */}
                    {person.professional?.skills && person.professional.skills.length > 0 && (
                      <div className="w-full mb-6">
                        <div className="flex flex-wrap gap-2 justify-center">
                          {person.professional.skills.slice(0, 3).map((skill, idx) => (
                            <span key={idx} className="px-2 py-1 bg-gray-200 text-gray-700 text-xs font-bold border-b-2 border-gray-300">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Action Buttons - 3D Style */}
                    <div className="flex gap-3 w-full mt-auto pt-4">
                      {person.email && (
                        <a 
                          href={`mailto:${person.email}`}
                          className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gray-800 text-white hover:bg-gray-900 transition-all text-sm font-bold border-b-4 border-black active:border-b-0 active:translate-y-1"
                        >
                          <Mail size={16} />
                          Email
                        </a>
                      )}
                      <button
                        onClick={() => handleShare(person)}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gray-200 text-gray-700 hover:bg-gray-300 transition-all text-sm font-bold border-b-4 border-gray-400 active:border-b-0 active:translate-y-1"
                      >
                        <Share2 size={16} />
                        Share
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Load More Button - 3D Style */}
          {hasMore && (
            <div className="flex justify-center mt-12">
              <button
                onClick={loadMore}
                disabled={loadingMore}
                className="px-10 py-3 bg-white text-gray-900 font-bold border-2 border-gray-300 border-b-8 hover:bg-gray-50 hover:border-gray-400 active:border-b-2 active:translate-y-1 transition-all flex items-center gap-2"
              >
                {loadingMore ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Loading Directory...
                  </>
                ) : (
                  `Load More Alumni (${displayCount} shown)`
                )}
              </button>
            </div>
          )}
          </>
        ) : (
          <div className="bg-gray-50 border-b-8 border-gray-300 p-16 text-center shadow-[0_4px_0px_rgb(0,0,0,0.05)]">
            <Building2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900">No alumni found</h3>
            <p className="text-gray-500 mt-2">Try adjusting your filters to see more results.</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default AlumniDirectory