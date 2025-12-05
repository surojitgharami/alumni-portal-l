import React, { useState, useEffect, useRef } from 'react'
import { 
  Loader2, CheckCircle, XCircle, Plus, X, Trash2, 
  Calendar, MapPin, Clock, Users, Video, Filter, AlertCircle 
} from 'lucide-react'
import { useAuth } from '../../App'
import api from '../../services/api'

// --- Interfaces ---
interface Event {
  id: string
  title: string
  description: string
  event_date: string
  location: string
  event_type: string
  status: string
  approved: boolean // Added this based on your logic
  created_by: string
  is_paid?: boolean
  fee_amount?: number
  created_at: string
  image?: string
}

// --- Constants ---
const PRIMARY_COLOR = "#0F4C81"
const SECONDARY_COLOR = "#FF8A00"
const BG_COLOR = "#F5F7FA"

export default function ManageEvents() {
  const { user } = useAuth()
  
  // State
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<"browse" | "pending" | "my_events">("browse")
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  
  // Form State
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [imagePreview, setImagePreview] = useState('')
  const [form, setForm] = useState({
    title: '',
    description: '',
    event_date: '',
    location: '',
    event_type: 'Offline',
    is_paid: false,
    fee_amount: 0,
    image: ''
  })

  // --- Effects ---
  useEffect(() => {
    fetchEvents()
  }, [])

  // --- API Actions ---
  const fetchEvents = async () => {
    try {
      setLoading(true)
      const response = await api.get('/api/events')
      setEvents(response.data)
    } catch (err) {
      console.error('Error fetching events:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title || !form.description || !form.event_date || !form.location) {
      alert('Please fill all required fields')
      return
    }

    setSubmitting(true)
    try {
      const eventData = {
        ...form,
        fee_amount: form.is_paid ? form.fee_amount : 0,
        image: imagePreview || ""
      }
      
      await api.post('/api/faculty/events', eventData)
      resetForm()
      await fetchEvents()
    } catch (err: any) {
      console.error('Error creating event:', err)
      alert(err.response?.data?.detail || 'Failed to create event')
    } finally {
      setSubmitting(false)
    }
  }

  const handleApprove = async (eventId: string) => {
    try {
      await api.post(`/api/faculty/events/${eventId}/approve`)
      // Optimistic update
      setEvents(events.map(e => e.id === eventId ? {...e, approved: true, status: 'approved'} : e))
    } catch (err) {
      console.error('Error approving event:', err)
    }
  }

  const handleReject = async (eventId: string) => {
    if (!window.confirm("Reject this event request?")) return
    try {
      await api.post(`/api/faculty/events/${eventId}/reject`)
      // Remove from list or mark rejected
      setEvents(events.map(e => e.id === eventId ? {...e, approved: false, status: 'rejected'} : e))
    } catch (err) {
      console.error('Error rejecting event:', err)
    }
  }

  const handleDelete = async (eventId: string) => {
    if (!window.confirm('Are you sure you want to delete this event?')) return
    try {
      await api.delete(`/api/faculty/events/${eventId}`)
      setEvents(events.filter(e => e.id !== eventId))
    } catch (err: any) {
      console.error('Error deleting event:', err)
      alert(err.response?.data?.detail || 'Failed to delete event')
    }
  }

  // --- Helpers ---
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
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

  const resetForm = () => {
    setForm({
      title: '',
      description: '',
      event_date: '',
      location: '',
      event_type: 'Offline',
      is_paid: false,
      fee_amount: 0,
      image: ''
    })
    setImagePreview('')
    setIsModalOpen(false)
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return {
      day: date.getDate(),
      month: date.toLocaleString('default', { month: 'short' }),
      full: date.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
    }
  }

  // --- Filtering Logic ---
  const getFilteredEvents = () => {
    switch (activeTab) {
      case 'browse':
        return events.filter(e => e.approved === true)
      case 'pending':
        // Show events that are NOT approved yet
        return events.filter(e => !e.approved && e.status !== 'rejected')
      case 'my_events':
        return events.filter(e => String(e.created_by) === String(user?.id))
      default:
        return events
    }
  }

  const filteredEvents = getFilteredEvents()
  const pendingCount = events.filter(e => !e.approved && e.status !== 'rejected').length

  return (
    <div className="min-h-screen pb-12" style={{ backgroundColor: BG_COLOR }}>
      {/* --- Top Header --- */}
      <div className="bg-white shadow-sm border-b sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-3">
              <Calendar className="w-8 h-8" style={{ color: PRIMARY_COLOR }} />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Events Portal</h1>
                <p className="text-xs text-gray-500">Manage and oversee department activities</p>
              </div>
            </div>
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 px-5 py-2.5 text-white rounded-lg shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5"
              style={{ backgroundColor: PRIMARY_COLOR }}
            >
              <Plus className="w-5 h-5" />
              <span className="font-medium">Add Event</span>
            </button>
          </div>

          {/* --- Navigation Tabs --- */}
          <div className="flex gap-8 mt-2">
            {[
              { id: 'browse', label: 'Browse Events', icon: Filter },
              { id: 'pending', label: 'Pending Approval', icon: AlertCircle, count: pendingCount },
              { id: 'my_events', label: 'My Created Events', icon: Users },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 py-4 px-2 border-b-2 transition-colors relative ${
                  activeTab === tab.id 
                    ? 'border-blue-600 text-blue-600 font-semibold' 
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
                style={{ borderColor: activeTab === tab.id ? PRIMARY_COLOR : 'transparent', color: activeTab === tab.id ? PRIMARY_COLOR : '' }}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
                {tab.count !== undefined && tab.count > 0 && (
                  <span className="ml-1 bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* --- Main Content Area --- */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="w-10 h-10 animate-spin text-gray-400" />
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-gray-100">
            <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900">No events found</h3>
            <p className="text-gray-500 mt-1">There are no events in this category yet.</p>
          </div>
        ) : (
          <>
            {/* View Logic: Grid for Browse/My Events, List for Pending */}
            {activeTab === 'pending' ? (
               <div className="space-y-4">
               {filteredEvents.map((event) => (
                 <div key={event.id} className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 flex flex-col md:flex-row gap-6 hover:shadow-md transition-shadow">
                   {/* Thumbnail */}
                   <div className="w-full md:w-48 h-32 flex-shrink-0 bg-gray-100 rounded-lg overflow-hidden">
                      {event.image ? (
                        <img src={event.image} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          <Calendar size={32} />
                        </div>
                      )}
                   </div>
                   
                   {/* Info */}
                   <div className="flex-grow">
                     <div className="flex justify-between items-start">
                        <h3 className="text-xl font-bold text-gray-900">{event.title}</h3>
                        <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full font-medium">Pending Approval</span>
                     </div>
                     <p className="text-gray-600 mt-2 line-clamp-2">{event.description}</p>
                     
                     <div className="flex flex-wrap gap-4 mt-4 text-sm text-gray-500">
                       <div className="flex items-center gap-1"><Clock size={14}/> {formatDate(event.event_date).full}</div>
                       <div className="flex items-center gap-1"><MapPin size={14}/> {event.location}</div>
                       <div className="flex items-center gap-1">
                          {event.event_type === 'Online' ? <Video size={14}/> : <Users size={14}/>}
                          {event.event_type}
                       </div>
                     </div>
                   </div>

                   {/* Actions */}
                   <div className="flex md:flex-col gap-2 justify-center min-w-[140px] border-t md:border-t-0 md:border-l pt-4 md:pt-0 md:pl-6 border-gray-100">
                      <button 
                        onClick={() => handleApprove(event.id)}
                        className="flex-1 bg-green-50 text-green-700 hover:bg-green-100 px-4 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors"
                      >
                        <CheckCircle size={16} /> Approve
                      </button>
                      <button 
                        onClick={() => handleReject(event.id)}
                        className="flex-1 bg-red-50 text-red-700 hover:bg-red-100 px-4 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors"
                      >
                        <XCircle size={16} /> Reject
                      </button>
                   </div>
                 </div>
               ))}
             </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredEvents.map((event) => {
                   const { day, month } = formatDate(event.event_date)
                   return (
                    <div key={event.id} className="group bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 flex flex-col h-full">
                      {/* Image Area */}
                      <div className="relative h-48 overflow-hidden bg-gray-200">
                        {event.image ? (
                          <img 
                            src={event.image} 
                            alt={event.title} 
                            className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500" 
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
                            <Calendar size={48} className="opacity-50" />
                          </div>
                        )}
                        
                        {/* Date Badge */}
                        <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm rounded-lg p-2 text-center shadow-lg min-w-[60px]">
                          <span className="block text-xl font-bold text-gray-900 leading-none">{day}</span>
                          <span className="block text-xs font-bold uppercase text-gray-500 mt-1">{month}</span>
                        </div>

                        {/* Status for My Events */}
                        {activeTab === 'my_events' && (
                          <div className={`absolute top-4 right-4 px-2 py-1 rounded text-xs font-bold shadow-sm ${event.approved ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                            {event.approved ? 'APPROVED' : 'PENDING'}
                          </div>
                        )}
                      </div>

                      {/* Content */}
                      <div className="p-5 flex-grow flex flex-col">
                        <div className="flex justify-between items-start mb-2">
                          <span className={`text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider ${event.event_type === 'Online' ? 'bg-blue-50 text-blue-600' : 'bg-purple-50 text-purple-600'}`}>
                            {event.event_type}
                          </span>
                          {event.is_paid && (
                            <span className="text-green-600 text-sm font-bold">₹{event.fee_amount}</span>
                          )}
                        </div>

                        <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-blue-700 transition-colors">
                          {event.title}
                        </h3>
                        
                        <div className="space-y-2 mt-auto text-sm text-gray-500 pt-4">
                          <div className="flex items-center gap-2">
                            <Clock size={14} className="text-gray-400" />
                            <span>{new Date(event.event_date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin size={14} className="text-gray-400" />
                            <span className="truncate">{event.location}</span>
                          </div>
                        </div>

                        {/* Delete button only for creator */}
                        {event.created_by === user?.id && (
                          <div className="pt-4 mt-4 border-t border-gray-100">
                            <button 
                              onClick={() => handleDelete(event.id)}
                              className="w-full flex items-center justify-center gap-2 text-red-600 hover:bg-red-50 py-2 rounded-lg text-sm font-medium transition-colors"
                            >
                              <Trash2 size={14} /> Remove Event
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </>
        )}
      </div>

      {/* --- Create Event Modal --- */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl animate-scale-in">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center z-10">
              <h2 className="text-xl font-bold text-gray-900">Create New Event</h2>
              <button onClick={resetForm} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                <X size={20} className="text-gray-500" />
              </button>
            </div>

            <form onSubmit={handleCreateEvent} className="p-6 space-y-6">
               {/* Image Upload */}
               <div className="flex gap-6 items-start">
                  <div 
                    onClick={() => !uploading && fileInputRef.current?.click()}
                    className="w-32 h-32 flex-shrink-0 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-all group overflow-hidden relative"
                  >
                    {imagePreview ? (
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <>
                        <div className="bg-blue-100 p-2 rounded-full mb-2 group-hover:bg-blue-200 transition-colors">
                          <Plus size={20} className="text-blue-600" />
                        </div>
                        <span className="text-xs text-gray-500 font-medium">Add Image</span>
                      </>
                    )}
                    {uploading && <div className="absolute inset-0 bg-white/80 flex items-center justify-center"><Loader2 className="animate-spin" /></div>}
                  </div>
                  <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  
                  <div className="flex-grow space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Event Title</label>
                      <input 
                        type="text" 
                        required
                        className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                        placeholder="Ex: Alumni Meetup 2025"
                        value={form.title}
                        onChange={e => setForm({...form, title: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Date & Time</label>
                      <input 
                        type="datetime-local" 
                        required
                        className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                        value={form.event_date}
                        onChange={e => setForm({...form, event_date: e.target.value})}
                      />
                    </div>
                  </div>
               </div>

               <div>
                 <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                 <textarea 
                    rows={3}
                    required
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                    placeholder="Describe the event details..."
                    value={form.description}
                    onChange={e => setForm({...form, description: e.target.value})}
                 />
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Location / Link</label>
                    <div className="relative">
                      <MapPin size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input 
                        type="text" 
                        required
                        className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                        placeholder="Location"
                        value={form.location}
                        onChange={e => setForm({...form, location: e.target.value})}
                      />
                    </div>
                 </div>
                 
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Event Type</label>
                    <div className="flex bg-gray-100 p-1 rounded-lg">
                      {['Offline', 'Online'].map(type => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setForm({...form, event_type: type})}
                          className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${
                            form.event_type === type 
                              ? 'bg-white text-blue-700 shadow-sm' 
                              : 'text-gray-500 hover:text-gray-700'
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                 </div>
               </div>

               <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${form.is_paid ? 'bg-blue-600 border-blue-600' : 'bg-white border-gray-300'}`}>
                        {form.is_paid && <CheckCircle size={14} className="text-white" />}
                      </div>
                      <input type="checkbox" className="hidden" checked={form.is_paid} onChange={e => setForm({...form, is_paid: e.target.checked})} />
                      <span className="font-medium text-gray-700">Paid Event?</span>
                    </label>
                    
                    {form.is_paid && (
                      <div className="flex items-center gap-2 animate-fade-in">
                        <span className="text-sm text-gray-500">Amount (₹)</span>
                        <input 
                          type="number" 
                          className="w-24 px-3 py-1.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
                          value={form.fee_amount}
                          onChange={e => setForm({...form, fee_amount: Number(e.target.value)})}
                        />
                      </div>
                    )}
                  </div>
               </div>

               <div className="pt-4 flex gap-3">
                 <button 
                  type="button" 
                  onClick={resetForm}
                  className="flex-1 py-3 border border-gray-300 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors"
                 >
                   Cancel
                 </button>
                 <button 
                  type="submit" 
                  disabled={submitting}
                  className="flex-1 py-3 text-white font-medium rounded-xl shadow-lg hover:shadow-xl hover:opacity-90 transition-all flex items-center justify-center gap-2"
                  style={{ backgroundColor: PRIMARY_COLOR }}
                 >
                   {submitting ? <Loader2 className="animate-spin" /> : 'Create Event'}
                 </button>
               </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}