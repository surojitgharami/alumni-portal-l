import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../App'
import api from '../services/api'
import { createPaymentOrder, verifyPayment, openRazorpayCheckout } from '../services/payments'
import Modal from '../components/Modal'
import QRViewer from '../components/QRViewer'
import { 
  Calendar, MapPin, Users, Loader2, ArrowLeft, CheckCircle, 
  Clock, Ticket, Building2, Share2, CreditCard 
} from 'lucide-react'

interface Event {
  id: string
  title: string
  department: string
  description: string
  event_date: string
  location: string
  is_paid: boolean
  fee_amount: number
  attendees_count: number
  created_at: string
  image?: string // Assuming image might be available, otherwise fallback
}

export default function EventDetails() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  
  const [event, setEvent] = useState<Event | null>(null)
  const [loading, setLoading] = useState(true)
  const [registering, setRegistering] = useState(false)
  const [error, setError] = useState('')
  const [ticketId, setTicketId] = useState<string | null>(null)
  const [showQR, setShowQR] = useState(false)
  const [showPaymentModal, setShowPaymentModal] = useState(false)

  useEffect(() => {
    fetchEvent()
  }, [id])

  const fetchEvent = async () => {
    try {
      const response = await api.get(`/api/events/${id}`)
      setEvent(response.data)
    } catch {
      setError('Failed to load event')
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async () => {
    if (!event || !user) return
    
    setRegistering(true)
    setError('')

    try {
      const response = await api.post(`/api/events/${id}/register`)
      
      if (response.data.requires_payment) {
        setShowPaymentModal(true)
      } else if (response.data.ticket_id) {
        setTicketId(response.data.ticket_id)
        setShowQR(true)
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Registration failed')
    } finally {
      setRegistering(false)
    }
  }

  const handlePayForEvent = async () => {
    if (!event || !user) return
    
    setRegistering(true)
    try {
      const orderData = await createPaymentOrder({
        amount: event.fee_amount,
        purpose: 'event',
        metadata: { event_id: event.id }
      })

      openRazorpayCheckout(
        orderData,
        { name: user.name, email: user.email, phone: user.phone },
        'event',
        async (response) => {
          try {
            await verifyPayment({
              ...response,
              purpose: 'event',
              metadata: { event_id: event.id }
            })
            
            const completeResponse = await api.post(`/api/events/${id}/complete-registration`)
            setTicketId(completeResponse.data.ticket_id)
            setShowPaymentModal(false)
            setShowQR(true)
          } catch {
            setError('Payment verification failed')
          }
          setRegistering(false)
        },
        () => {
          setRegistering(false)
        }
      )
    } catch {
      setError('Failed to create payment order')
      setRegistering(false)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return {
      full: date.toLocaleDateString('en-IN', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }),
      time: date.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit'
      })
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-sky-50">
        <Loader2 className="w-10 h-10 animate-spin text-sky-600" />
      </div>
    )
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-sky-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-[2rem] p-10 text-center shadow-xl max-w-md w-full">
          <h3 className="text-xl font-bold text-slate-900 mb-2">Event Not Found</h3>
          <p className="text-slate-500 mb-6">The event you are looking for might have been removed or does not exist.</p>
          <button 
            onClick={() => navigate('/events')} 
            className="px-6 py-3 bg-sky-500 text-white rounded-xl font-bold hover:bg-sky-600 transition-all shadow-lg shadow-sky-200"
          >
            Back to Events
          </button>
        </div>
      </div>
    )
  }

  const dateInfo = formatDate(event.event_date)

  return (
    <div className="min-h-screen bg-sky-50 font-sans py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        
        {/* Navigation */}
        <button
          onClick={() => navigate('/events')}
          className="group flex items-center gap-2 text-slate-500 hover:text-sky-600 mb-6 transition-colors font-bold"
        >
          <div className="bg-white p-2 rounded-xl shadow-sm border border-slate-200 group-hover:border-sky-200 transition-all">
            <ArrowLeft className="w-5 h-5" />
          </div>
          <span>Back to Events</span>
        </button>

        <div className="bg-white rounded-[2.5rem] shadow-xl shadow-sky-100 border border-sky-100 overflow-hidden relative">
          
          {/* Header Banner */}
          <div className="relative h-64 md:h-80 bg-slate-900 overflow-hidden">
            {event.image ? (
              <img src={event.image} alt={event.title} className="w-full h-full object-cover opacity-80" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-sky-500 to-blue-700 flex flex-col items-center justify-center">
                <Calendar className="w-20 h-20 text-white/30" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent"></div>
            
            <div className="absolute bottom-0 left-0 w-full p-8 md:p-10 text-white">
              <div className="flex flex-wrap gap-3 mb-4">
                <span className={`px-4 py-1.5 rounded-full text-sm font-bold backdrop-blur-md border border-white/20 ${event.is_paid ? 'bg-amber-500/20 text-amber-200' : 'bg-emerald-500/20 text-emerald-200'}`}>
                  {event.is_paid ? 'Paid Event' : 'Free Entry'}
                </span>
                <span className="px-4 py-1.5 rounded-full text-sm font-bold bg-white/20 backdrop-blur-md border border-white/20 text-white">
                  {event.department}
                </span>
              </div>
              <h1 className="text-3xl md:text-5xl font-extrabold leading-tight mb-2">{event.title}</h1>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-8 p-8 md:p-10">
            
            {/* Main Content */}
            <div className="md:col-span-2 space-y-8">
              
              {/* Info Grid */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="bg-sky-50/50 p-4 rounded-2xl border border-sky-100 flex items-start gap-3">
                  <div className="p-2.5 bg-white rounded-xl text-sky-500 shadow-sm"><Calendar className="w-5 h-5" /></div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase">Date</p>
                    <p className="font-semibold text-slate-900">{dateInfo.full}</p>
                  </div>
                </div>
                <div className="bg-sky-50/50 p-4 rounded-2xl border border-sky-100 flex items-start gap-3">
                  <div className="p-2.5 bg-white rounded-xl text-sky-500 shadow-sm"><Clock className="w-5 h-5" /></div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase">Time</p>
                    <p className="font-semibold text-slate-900">{dateInfo.time}</p>
                  </div>
                </div>
                <div className="bg-sky-50/50 p-4 rounded-2xl border border-sky-100 flex items-start gap-3">
                  <div className="p-2.5 bg-white rounded-xl text-sky-500 shadow-sm"><MapPin className="w-5 h-5" /></div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase">Location</p>
                    <p className="font-semibold text-slate-900">{event.location}</p>
                  </div>
                </div>
                <div className="bg-sky-50/50 p-4 rounded-2xl border border-sky-100 flex items-start gap-3">
                  <div className="p-2.5 bg-white rounded-xl text-sky-500 shadow-sm"><Users className="w-5 h-5" /></div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase">Attendees</p>
                    <p className="font-semibold text-slate-900">{event.attendees_count} Registered</p>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <div className="w-1.5 h-6 bg-sky-500 rounded-full"></div>
                  About Event
                </h3>
                <div className="prose prose-slate max-w-none text-slate-600 leading-relaxed whitespace-pre-wrap">
                  {event.description}
                </div>
              </div>
            </div>

            {/* Sidebar Actions */}
            <div className="md:col-span-1 space-y-6">
              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-lg shadow-slate-100/50 sticky top-24">
                
                {ticketId && !showQR ? (
                  <div className="bg-emerald-50 rounded-xl p-6 text-center border border-emerald-100 mb-4">
                    <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3 text-emerald-600">
                      <CheckCircle className="w-6 h-6" />
                    </div>
                    <h3 className="font-bold text-emerald-900 mb-1">Registered!</h3>
                    <p className="text-sm text-emerald-700 mb-4">You are going to this event.</p>
                    <button 
                      onClick={() => setShowQR(true)}
                      className="w-full py-2 bg-white text-emerald-600 font-bold text-sm rounded-lg border border-emerald-200 hover:bg-emerald-50 transition-colors"
                    >
                      View Ticket
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="text-center mb-6">
                      <p className="text-slate-500 text-sm font-medium mb-1">Registration Fee</p>
                      <div className="flex items-center justify-center gap-1 text-slate-900">
                        {event.is_paid ? (
                          <>
                            <span className="text-lg font-bold text-slate-400">₹</span>
                            <span className="text-4xl font-extrabold">{event.fee_amount}</span>
                          </>
                        ) : (
                          <span className="text-4xl font-extrabold text-emerald-500">Free</span>
                        )}
                      </div>
                    </div>

                    {error && (
                      <div className="mb-4 p-3 bg-red-50 border border-red-100 rounded-lg text-red-600 text-sm text-center">
                        {error}
                      </div>
                    )}

                    <button
                      onClick={handleRegister}
                      disabled={registering}
                      className="w-full py-4 bg-sky-500 hover:bg-sky-600 text-white font-bold rounded-xl shadow-lg shadow-sky-200 hover:shadow-sky-300 transition-all transform hover:-translate-y-0.5 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
                    >
                      {registering ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <>
                          <Ticket className="w-5 h-5" />
                          {event.is_paid ? 'Book Ticket' : 'Register Now'}
                        </>
                      )}
                    </button>
                    
                    <p className="text-center text-xs text-slate-400 mt-4">
                      {event.is_paid ? 'Secure payment powered by Razorpay' : 'Limited seats available'}
                    </p>
                  </>
                )}

                <div className="mt-6 pt-6 border-t border-slate-100">
                  <p className="text-xs font-bold text-slate-400 uppercase mb-3 text-center">Share Event</p>
                  <div className="flex justify-center gap-2">
                    <button className="p-3 bg-slate-50 hover:bg-sky-50 text-slate-600 hover:text-sky-600 rounded-xl transition-colors">
                      <Share2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Modal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        title="Complete Registration"
      >
        <div className="text-center p-4">
          <div className="w-16 h-16 bg-sky-100 rounded-full flex items-center justify-center mx-auto mb-4 text-sky-600">
            <Ticket className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-2">{event.title}</h3>
          <p className="text-slate-500 mb-6 text-sm">
            Complete your payment to confirm your seat for this event.
          </p>
          
          <div className="bg-slate-50 rounded-xl p-4 mb-6 border border-slate-100">
            <p className="text-sm text-slate-500 mb-1 uppercase font-bold text-xs">Total Amount</p>
            <p className="text-3xl font-black text-slate-900">₹ {event.fee_amount}</p>
          </div>
          
          <button
            onClick={handlePayForEvent}
            disabled={registering}
            className="w-full py-3.5 bg-sky-500 hover:bg-sky-600 text-white font-bold rounded-xl shadow-lg shadow-sky-200 transition-all flex items-center justify-center gap-2"
          >
            {registering ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Pay Now'}
          </button>
        </div>
      </Modal>

      {ticketId && (
        <QRViewer
          isOpen={showQR}
          onClose={() => setShowQR(false)}
          ticketId={ticketId}
          eventTitle={event.title}
        />
      )}
    </div>
  )
}