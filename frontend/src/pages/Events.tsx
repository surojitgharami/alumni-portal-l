import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import { 
  Calendar, MapPin, Users, Loader2, Search, Filter, 
  ChevronDown, Video, Clock, X 
} from 'lucide-react'

interface Event {
  id: string
  _id?: string
  title: string
  department: string
  description: string
  event_date: string
  location: string
  is_paid: boolean
  fee_amount: number
  attendees_count: number
  created_at: string
  image?: string
  event_type?: string
}

function Events() {
  const [allEvents, setAllEvents] = useState<Event[]>([])
  const [featuredEventIds, setFeaturedEventIds] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Filter States
  const [search, setSearch] = useState("")
  const [department, setDepartment] = useState("All")
  const [timeFilter, setTimeFilter] = useState("Upcoming")
  const [paidFilter, setPaidFilter] = useState("All")

  useEffect(() => {
    fetchEvents()
  }, [])

  const fetchEvents = async () => {
    try {
      const eventsRes = await api.get('/api/events')
      const events = Array.isArray(eventsRes.data) 
        ? eventsRes.data.map((e: any) => ({...e, id: e._id || e.id})) 
        : []
      setAllEvents(events)

      const featuredRes = await api.get('/api/admin/content/events-featured').catch(() => ({ data: { event_ids: [] } }))
      setFeaturedEventIds(featuredRes.data.event_ids || [])
    } catch (err) {
      setError('Failed to load events')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const departments = ["All", ...new Set(allEvents.map(e => e.department).filter(d => d !== 'All'))]

  const filteredEvents = useMemo(() => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    let result = allEvents.filter(event => {
      const eventDate = new Date(event.event_date)
      eventDate.setHours(0, 0, 0, 0)

      // Search filter
      const matchesSearch = 
        event.title.toLowerCase().includes(search.toLowerCase()) || 
        event.location.toLowerCase().includes(search.toLowerCase())

      // Department filter
      const matchesDept = department === "All" || event.department === department

      // Paid filter
      const matchesPaid = paidFilter === "All" || 
        (paidFilter === "Paid" && event.is_paid) || 
        (paidFilter === "Free" && !event.is_paid)

      // Time filter
      let matchesTime = true
      if (timeFilter === "Upcoming") {
        matchesTime = eventDate >= today
      } else if (timeFilter === "Past") {
        matchesTime = eventDate < today
      } else if (timeFilter === "This Month") {
        matchesTime = eventDate.getMonth() === today.getMonth() && eventDate.getFullYear() === today.getFullYear()
      }

      return matchesSearch && matchesDept && matchesPaid && matchesTime
    })

    // Sort: featured first, then by date
    result.sort((a, b) => {
      const aFeatured = featuredEventIds.includes(a.id || a._id || '')
      const bFeatured = featuredEventIds.includes(b.id || b._id || '')
      
      if (aFeatured !== bFeatured) {
        return aFeatured ? -1 : 1
      }

      const dateA = new Date(a.event_date)
      const dateB = new Date(b.event_date)
      
      if (timeFilter === "Past") {
        return dateB.getTime() - dateA.getTime()
      } else {
        return dateA.getTime() - dateB.getTime()
      }
    })

    return result
  }, [search, department, timeFilter, paidFilter, allEvents, featuredEventIds])

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getEventType = (location: string) => {
    return location.toLowerCase().includes('zoom') || 
           location.toLowerCase().includes('online') || 
           location.toLowerCase().includes('virtual') 
      ? 'Online' 
      : 'Offline'
  }

  const EventCard = ({ event }: { event: Event }) => {
    const eventDate = new Date(event.event_date)
    const today = new Date()
    const isToday = eventDate.toDateString() === today.toDateString()
    const isPast = eventDate < today && !isToday
    const isFeatured = featuredEventIds.includes(event.id || event._id || '')
    const eventType = getEventType(event.location)

    return (
      <Link to={`/events/${event.id || event._id}`}>
        <div className="group bg-white rounded-[2rem] shadow-lg shadow-sky-100/50 border border-sky-100 overflow-hidden hover:shadow-xl hover:shadow-sky-200 hover:-translate-y-1 transition-all duration-300 flex flex-col h-full relative">
          
          {/* Featured Badge */}
          {isFeatured && (
            <div className="absolute top-0 right-0 z-20">
              <div className="bg-yellow-400 text-yellow-900 text-xs font-bold px-4 py-1.5 rounded-bl-2xl shadow-sm">
                ★ Featured
              </div>
            </div>
          )}

          {/* Image Header */}
          <div className="relative h-56 w-full overflow-hidden">
            {event.image ? (
              <img 
                src={event.image} 
                alt={event.title} 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-sky-100 to-blue-50 flex flex-col items-center justify-center text-sky-300">
                <Calendar className="w-16 h-16 mb-2 opacity-50" />
                <p className="text-sm font-bold uppercase tracking-wider">No Cover Image</p>
              </div>
            )}

            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/30 to-transparent"></div>
            
            {/* Status & Department */}
            <div className="absolute top-4 left-4 flex flex-wrap gap-2 z-10">
              <span className="bg-white/20 backdrop-blur-md border border-white/20 text-white text-xs font-bold px-3 py-1 rounded-full">
                {event.department}
              </span>
              {isToday && (
                <span className="bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full animate-pulse shadow-lg shadow-red-500/30">
                  Live Now
                </span>
              )}
            </div>

            {/* Date Box */}
            <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-sm rounded-2xl p-2 text-center min-w-[60px] shadow-lg">
              <span className="block text-xs font-bold text-sky-500 uppercase tracking-wider">
                {eventDate.toLocaleString('default', { month: 'short' })}
              </span>
              <span className="block text-2xl font-black text-slate-800 leading-none">
                {eventDate.getDate()}
              </span>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 flex-grow flex flex-col">
            <div className="mb-4">
              <h3 className="text-xl font-bold text-slate-900 mb-2 line-clamp-2 group-hover:text-sky-600 transition-colors leading-tight">
                {event.title}
              </h3>
              <p className="text-slate-500 text-sm line-clamp-2 leading-relaxed">
                {event.description}
              </p>
            </div>
            
            <div className="space-y-3 mb-6">
              <div className="flex items-center gap-3 text-sm text-slate-600">
                <div className="w-8 h-8 rounded-full bg-sky-50 flex items-center justify-center text-sky-500 shrink-0">
                  <Clock size={16} />
                </div>
                <span className="font-medium">{formatDate(event.event_date)}</span>
              </div>
              
              <div className="flex items-center gap-3 text-sm text-slate-600">
                <div className="w-8 h-8 rounded-full bg-sky-50 flex items-center justify-center text-sky-500 shrink-0">
                  {eventType === 'Online' ? <Video size={16} /> : <MapPin size={16} />}
                </div>
                <span className="font-medium truncate">{event.location}</span>
              </div>

              <div className="flex items-center gap-3 text-sm text-slate-600">
                <div className="w-8 h-8 rounded-full bg-sky-50 flex items-center justify-center text-sky-500 shrink-0">
                  <Users size={16} />
                </div>
                <span className="font-medium">{event.attendees_count || 0} Attending</span>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-auto pt-4 border-t border-sky-50 flex items-center justify-between">
              <div>
                {event.is_paid ? (
                  <span className="text-amber-600 bg-amber-50 px-3 py-1 rounded-lg text-sm font-bold border border-amber-100">
                    ₹ {event.fee_amount}
                  </span>
                ) : (
                  <span className="text-emerald-600 bg-emerald-50 px-3 py-1 rounded-lg text-sm font-bold border border-emerald-100">
                    Free
                  </span>
                )}
              </div>
              
              <span className={`text-sm font-bold flex items-center gap-1 transition-colors ${isPast ? 'text-slate-400' : 'text-sky-600 group-hover:translate-x-1'}`}>
                {isPast ? 'View Recap' : 'Details'} 
                {!isPast && <span className="text-lg">→</span>}
              </span>
            </div>
          </div>
        </div>
      </Link>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-sky-50">
        <Loader2 className="w-10 h-10 animate-spin text-sky-600" />
      </div>
    )
  }

  return (
    <div className="bg-sky-50 min-h-screen font-sans">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Header Section */}
        <div className="mb-10 text-center md:text-left">
          <h1 className="text-4xl font-extrabold text-slate-900 mb-2">Events & Gatherings</h1>
          <p className="text-lg text-slate-500 max-w-2xl">
            Explore workshops, reunions, and networking sessions curated for our alumni community.
          </p>
        </div>

        {error && (
          <div className="p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 mb-8 flex items-center gap-2">
            <span className="font-bold">Error:</span> {error}
          </div>
        )}

        {/* Modern Filter Bar */}
        <div className="bg-white p-2 rounded-2xl shadow-xl shadow-sky-100/50 border border-sky-100 mb-10 sticky top-24 z-30">
          <div className="flex flex-col lg:flex-row gap-2">
            
            {/* Search */}
            <div className="relative flex-grow group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-slate-400 group-focus-within:text-sky-500 transition-colors" />
              </div>
              <input
                type="text"
                placeholder="Search events..."
                className="block w-full pl-11 pr-4 py-3 bg-slate-50 border-transparent rounded-xl text-slate-900 placeholder-slate-400 focus:bg-white focus:border-sky-500 focus:ring-2 focus:ring-sky-100 transition-all outline-none font-medium"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="flex gap-2 overflow-x-auto pb-2 lg:pb-0 no-scrollbar">
              {/* Department Dropdown */}
              <div className="relative min-w-[160px]">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Filter className="h-4 w-4 text-slate-500" />
                </div>
                <select
                  className="block w-full pl-10 pr-8 py-3 bg-white border border-slate-200 rounded-xl text-slate-700 font-medium focus:border-sky-500 focus:ring-2 focus:ring-sky-100 outline-none appearance-none cursor-pointer hover:bg-slate-50 transition-colors"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                >
                  {departments.map(dept => <option key={dept} value={dept}>{dept === 'All' ? 'All Depts' : dept}</option>)}
                </select>
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                </div>
              </div>

              {/* Time Dropdown */}
              <div className="relative min-w-[140px]">
                <select
                  className="block w-full pl-4 pr-8 py-3 bg-white border border-slate-200 rounded-xl text-slate-700 font-medium focus:border-sky-500 focus:ring-2 focus:ring-sky-100 outline-none appearance-none cursor-pointer hover:bg-slate-50 transition-colors"
                  value={timeFilter}
                  onChange={(e) => setTimeFilter(e.target.value)}
                >
                  <option value="All">All Time</option>
                  <option value="Upcoming">Upcoming</option>
                  <option value="This Month">This Month</option>
                  <option value="Past">Past</option>
                </select>
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                </div>
              </div>

              {/* Paid Filter Buttons */}
              <div className="flex bg-slate-100 p-1 rounded-xl">
                {['All', 'Free', 'Paid'].map((type) => (
                  <button
                    key={type}
                    onClick={() => setPaidFilter(type)}
                    className={`px-4 py-2 text-sm font-bold rounded-lg transition-all ${
                      paidFilter === type 
                        ? 'bg-white text-sky-600 shadow-sm' 
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
              
              {/* Clear Filters Button */}
              {(search || department !== "All" || timeFilter !== "Upcoming" || paidFilter !== "All") && (
                <button 
                  onClick={() => {setSearch(""); setDepartment("All"); setTimeFilter("Upcoming"); setPaidFilter("All");}}
                  className="p-3 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                  title="Clear Filters"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Events Grid */}
        {filteredEvents.length === 0 ? (
          <div className="bg-white rounded-[2rem] border border-dashed border-slate-300 p-16 text-center">
            <div className="mx-auto h-20 w-20 text-sky-200 mb-6 bg-sky-50 rounded-full flex items-center justify-center">
              <Search size={40} />
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-2">No events found</h3>
            <p className="text-slate-500 mb-8 max-w-md mx-auto">We couldn't find any events matching your filters. Try adjusting your search criteria or clear filters.</p>
            <button 
              onClick={() => {setSearch(""); setDepartment("All"); setTimeFilter("All"); setPaidFilter("All");}}
              className="px-6 py-3 bg-sky-500 text-white font-bold rounded-xl hover:bg-sky-600 transition-colors shadow-lg shadow-sky-200"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredEvents.map(event => (
              <EventCard key={event.id || event._id} event={event} />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

export default Events