import { useState, useEffect, useRef } from 'react'
import AdminLayout from '../../components/AdminLayout'
import api from '../../services/api'
import { 
  Loader2, Plus, Edit2, Trash2, X, Calendar, 
  MapPin, Users, Clock, Image as ImageIcon,
  CheckCircle, AlertCircle, Search
} from 'lucide-react'

interface Event {
  _id: string
  title: string
  description: string
  event_date: string
  location?: string
  department: string
  is_paid: boolean
  fee_amount: number
  approved: boolean
  image?: string
  attendees_count?: number
}

export default function ManageEvents() {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [form, setForm] = useState({ 
    title: '', 
    description: '', 
    event_date: '', 
    location: '',
    event_type: 'Offline',
    department: '', 
    is_paid: false, 
    fee_amount: 0,
    image: ''
  })
  const [imagePreview, setImagePreview] = useState('')
  const [uploading, setUploading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    fetchEvents()
  }, [])

  const fetchEvents = async () => {
    try {
      const res = await api.get('/api/admin/events-list')
      setEvents(res.data)
    } catch (error) {
      console.error('Failed to fetch events:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    const reader = new FileReader()
    reader.onloadend = () => {
      const base64 = reader.result as string
      setForm({ ...form, image: base64 })
      setImagePreview(base64)
      setUploading(false)
    }
    reader.readAsDataURL(file)
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (editingId) {
        await api.patch(`/api/admin/events/${editingId}`, form)
        setEditingId(null)
      } else {
        await api.post('/api/admin/events', form)
      }
      setShowForm(false)
      resetForm()
      fetchEvents()
    } catch (error) {
      console.error('Failed to create/update event:', error)
    }
  }

  const handleEdit = (event: Event) => {
    setForm({
      title: event.title,
      description: event.description,
      event_date: event.event_date,
      location: event.location || '',
      event_type: (event as any).event_type || 'Offline',
      department: event.department,
      is_paid: event.is_paid,
      fee_amount: event.fee_amount,
      image: event.image || ''
    })
    setImagePreview(event.image || '')
    setEditingId(event._id)
    setShowForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleCancel = () => {
    setShowForm(false)
    setEditingId(null)
    resetForm()
  }

  const resetForm = () => {
    setForm({ 
      title: '', 
      description: '', 
      event_date: '', 
      location: '',
      event_type: 'Offline',
      department: '', 
      is_paid: false, 
      fee_amount: 0,
      image: ''
    })
    setImagePreview('')
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this event? This action cannot be undone.')) return
    try {
      await api.delete(`/api/admin/events/${id}`)
      setEvents(events.filter(e => e._id !== id))
    } catch (error) {
      console.error('Failed to delete event:', error)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getEventType = (location: string) => {
    return location?.toLowerCase().includes('zoom') || 
           location?.toLowerCase().includes('online') || 
           location?.toLowerCase().includes('virtual') 
      ? 'Online' 
      : 'Offline'
  }

  const filteredEvents = events.filter(event => 
    event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.department.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center min-h-[80vh]">
          <Loader2 className="w-10 h-10 animate-spin text-sky-500" />
        </div>
      </AdminLayout>
    )
  }

  return (
    <AdminLayout>
      <div className="min-h-screen bg-sky-50 font-sans p-6 md:p-8">
        <div className="max-w-7xl mx-auto">
          
          {/* Header Section */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Event Management</h1>
              <p className="text-slate-500 mt-1">Organize meetups, webinars, and reunions</p>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="relative hidden md:block">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input 
                  type="text"
                  placeholder="Search events..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2.5 bg-white border border-sky-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 w-64 shadow-sm"
                />
              </div>
              <button
                onClick={() => {
                  resetForm()
                  setEditingId(null)
                  setShowForm(!showForm)
                }}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold shadow-lg transition-all transform hover:-translate-y-0.5 ${
                  showForm 
                    ? 'bg-slate-200 text-slate-600 hover:bg-slate-300' 
                    : 'bg-sky-500 text-white hover:bg-sky-600 shadow-sky-200'
                }`}
              >
                {showForm ? <X className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                {showForm ? 'Close Form' : 'Create Event'}
              </button>
            </div>
          </div>

          {/* Create/Edit Form */}
          {showForm && (
            <div className="bg-white rounded-[2rem] shadow-xl shadow-sky-100 border border-sky-100 p-8 mb-10 animate-in slide-in-from-top-4 duration-300">
              <div className="flex justify-between items-center mb-8 pb-4 border-b border-sky-50">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">{editingId ? 'Edit Event Details' : 'Create New Event'}</h3>
                  <p className="text-sm text-slate-500">Fill in the information below to publish an event</p>
                </div>
                {editingId && (
                   <span className="bg-amber-100 text-amber-700 text-xs font-bold px-3 py-1 rounded-full">Editing Mode</span>
                )}
              </div>

              <form onSubmit={handleCreate} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Left Column - Image */}
                <div className="lg:col-span-1">
                  <label className="block text-sm font-bold text-slate-700 mb-3">Event Cover Image</label>
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className={`aspect-video rounded-2xl border-2 border-dashed border-sky-200 flex flex-col items-center justify-center cursor-pointer transition-all hover:border-sky-400 hover:bg-sky-50 group overflow-hidden relative ${!imagePreview ? 'bg-sky-50/50' : ''}`}
                  >
                    {imagePreview ? (
                      <>
                        <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <p className="text-white font-bold flex items-center gap-2"><Edit2 className="w-4 h-4" /> Change Image</p>
                        </div>
                      </>
                    ) : (
                      <div className="text-center p-6">
                        <div className="w-12 h-12 bg-sky-100 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform text-sky-500">
                          <ImageIcon className="w-6 h-6" />
                        </div>
                        <p className="text-sm font-semibold text-slate-600">Click to upload image</p>
                        <p className="text-xs text-slate-400 mt-1">PNG, JPG up to 5MB</p>
                      </div>
                    )}
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={uploading}
                    className="hidden"
                  />
                  {uploading && <p className="text-xs text-center text-sky-500 mt-2 font-medium animate-pulse">Uploading...</p>}
                </div>

                {/* Right Column - Form Fields */}
                <div className="lg:col-span-2 space-y-5">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Event Title</label>
                    <input
                      type="text"
                      placeholder="e.g. Annual Alumni Meetup 2025"
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      className="w-full px-4 py-3 bg-sky-50 border border-sky-100 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Description</label>
                    <textarea
                      placeholder="What is this event about?"
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      className="w-full px-4 py-3 bg-sky-50 border border-sky-100 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all outline-none resize-none"
                      rows={3}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Date & Time</label>
                      <input
                        type="datetime-local"
                        value={form.event_date}
                        onChange={(e) => setForm({ ...form, event_date: e.target.value })}
                        className="w-full px-4 py-3 bg-sky-50 border border-sky-100 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all outline-none"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Location / Link</label>
                      <input
                        type="text"
                        placeholder="e.g. Auditorium A or Zoom Link"
                        value={form.location}
                        onChange={(e) => setForm({ ...form, location: e.target.value })}
                        className="w-full px-4 py-3 bg-sky-50 border border-sky-100 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all outline-none"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Department</label>
                      <input
                        type="text"
                        placeholder="e.g. CSE, IT, or 'All'"
                        value={form.department}
                        onChange={(e) => setForm({ ...form, department: e.target.value })}
                        className="w-full px-4 py-3 bg-sky-50 border border-sky-100 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Event Type</label>
                      <div className="flex gap-2 bg-sky-50 p-1.5 rounded-xl border border-sky-100">
                        {['Offline', 'Online'].map((type) => (
                          <button
                            key={type}
                            type="button"
                            onClick={() => setForm({...form, event_type: type})}
                            className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${
                              form.event_type === type 
                                ? 'bg-white text-sky-600 shadow-sm' 
                                : 'text-slate-500 hover:text-slate-700'
                            }`}
                          >
                            {type}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="bg-sky-50/50 p-4 rounded-xl border border-sky-100">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        id="isPaid"
                        checked={form.is_paid}
                        onChange={(e) => setForm({ ...form, is_paid: e.target.checked, fee_amount: e.target.checked ? form.fee_amount : 0 })}
                        className="w-5 h-5 rounded text-sky-500 focus:ring-sky-500 border-gray-300"
                      />
                      <label htmlFor="isPaid" className="text-sm font-bold text-slate-700">This is a paid event</label>
                    </div>
                    
                    {form.is_paid && (
                      <div className="mt-3 pl-8 animate-in slide-in-from-top-2">
                        <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Entry Fee (₹)</label>
                        <input
                          type="number"
                          placeholder="0.00"
                          value={form.fee_amount}
                          onChange={(e) => setForm({ ...form, fee_amount: Number(e.target.value) })}
                          className="w-full max-w-[150px] px-3 py-2 bg-white border border-sky-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                          min="0"
                        />
                      </div>
                    )}
                  </div>

                  <div className="flex justify-end gap-3 pt-4 border-t border-sky-50">
                    <button
                      type="button"
                      onClick={handleCancel}
                      className="px-6 py-2.5 font-bold text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-8 py-2.5 bg-sky-500 hover:bg-sky-600 text-white font-bold rounded-xl shadow-lg shadow-sky-200 hover:shadow-sky-300 transition-all transform hover:-translate-y-0.5"
                    >
                      {editingId ? 'Update Event' : 'Publish Event'}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          )}

          {/* Events Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredEvents.map((event) => {
              const eventDate = new Date(event.event_date)
              const today = new Date()
              const isToday = eventDate.toDateString() === today.toDateString()
              const eventType = getEventType(event.location || '')

              return (
                <div
                  key={event._id}
                  className="group bg-white rounded-[1.5rem] shadow-lg shadow-sky-100 border border-sky-100 overflow-hidden hover:shadow-2xl hover:shadow-sky-200/50 hover:-translate-y-1 transition-all duration-300 flex flex-col h-full"
                >
                  {/* Image Section */}
                  <div className="relative h-48 bg-slate-100 overflow-hidden">
                    {event.image ? (
                      <img
                        src={event.image}
                        alt={event.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-sky-100 to-blue-50 flex flex-col items-center justify-center text-sky-300">
                        <Calendar className="w-12 h-12 mb-2" />
                        <span className="text-xs font-bold uppercase tracking-widest">No Cover Image</span>
                      </div>
                    )}
                    
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity"></div>
                    
                    {/* Top Badges */}
                    <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                      <span className="bg-white/20 backdrop-blur-md text-white text-xs font-bold px-3 py-1 rounded-full border border-white/20">
                        {event.department}
                      </span>
                      {isToday && (
                        <span className="bg-red-500/90 backdrop-blur-md text-white text-xs font-bold px-3 py-1 rounded-full animate-pulse">
                          Live Now
                        </span>
                      )}
                    </div>

                    <div className="absolute top-4 right-4">
                      <span className={`backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 border border-white/20 ${
                        eventType === 'Online' ? 'bg-blue-500/80 text-white' : 'bg-emerald-500/80 text-white'
                      }`}>
                         {eventType === 'Online' ? '📱 Online' : '📍 Offline'}
                      </span>
                    </div>

                    {/* Date Overlay */}
                    <div className="absolute bottom-4 left-4 text-white">
                      <div className="flex items-end gap-2">
                        <span className="text-3xl font-bold leading-none">{eventDate.getDate()}</span>
                        <div className="flex flex-col text-xs font-bold uppercase tracking-wider opacity-90 pb-1">
                          <span>{eventDate.toLocaleString('default', { month: 'short' })}</span>
                          <span>{eventDate.getFullYear()}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Content Section */}
                  <div className="p-6 flex-1 flex flex-col">
                    <div className="mb-4">
                      <h3 className="text-lg font-bold text-slate-900 mb-2 line-clamp-2 leading-tight group-hover:text-sky-600 transition-colors">
                        {event.title}
                      </h3>
                      <p className="text-slate-500 text-sm line-clamp-2 mb-4">
                        {event.description}
                      </p>
                      
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                           <Clock className="w-4 h-4 text-sky-400" />
                           {formatDate(event.event_date)}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                           <MapPin className="w-4 h-4 text-sky-400" />
                           <span className="truncate">{event.location}</span>
                        </div>
                      </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="mt-auto pt-4 border-t border-sky-50 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                         {event.is_paid ? (
                           <span className="bg-amber-50 text-amber-700 text-xs font-bold px-2 py-1 rounded-lg border border-amber-100">
                             ₹ {event.fee_amount}
                           </span>
                         ) : (
                           <span className="bg-emerald-50 text-emerald-700 text-xs font-bold px-2 py-1 rounded-lg border border-emerald-100">
                             Free Entry
                           </span>
                         )}
                         <span className={`text-xs font-bold px-2 py-1 rounded-lg border ${
                           event.approved 
                             ? 'bg-sky-50 text-sky-700 border-sky-100' 
                             : 'bg-slate-100 text-slate-600 border-slate-200'
                         }`}>
                           {event.approved ? 'Published' : 'Pending'}
                         </span>
                      </div>
                      
                      <div className="flex gap-1">
                        <button
                          onClick={() => handleEdit(event)}
                          className="p-2 text-sky-600 hover:bg-sky-50 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(event._id)}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {events.length === 0 && !loading && (
            <div className="text-center py-20 bg-white rounded-[2rem] border border-dashed border-sky-200">
              <div className="w-16 h-16 bg-sky-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-8 h-8 text-sky-300" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">No Events Found</h3>
              <p className="text-slate-500 max-w-sm mx-auto mb-6">Get started by creating your first event to engage with the alumni community.</p>
              <button
                onClick={() => setShowForm(true)}
                className="px-6 py-3 bg-sky-500 hover:bg-sky-600 text-white font-bold rounded-xl shadow-lg shadow-sky-200 hover:shadow-sky-300 transition-all flex items-center gap-2 mx-auto"
              >
                <Plus className="w-5 h-5" />
                Create First Event
              </button>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}