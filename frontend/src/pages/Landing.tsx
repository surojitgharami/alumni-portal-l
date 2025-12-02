import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Users, Briefcase, Calendar, ArrowRight, CheckCircle, ChevronLeft, ChevronRight, MapPin, MessageSquare, ExternalLink } from 'lucide-react'
import { motion, useScroll, useTransform } from 'framer-motion'
import api from '../services/api'
import { useAuth } from '../App'

interface Event {
  _id: string
  title: string
  event_date: string
  location: string
  department: string
  image?: string
}

interface Announcement {
  _id: string
  title: string
  content: string
  created_at: string
}

function Landing() {
  const { user } = useAuth()
  
  // --- Parallax Hooks Setup ---
  const { scrollY } = useScroll();
  const heroTextY = useTransform(scrollY, [0, 500], [0, 150]);
  const heroOpacity = useTransform(scrollY, [0, 400], [1, 0]);
  const statsY = useTransform(scrollY, [0, 500], [0, -50]);

  const [currentSlide, setCurrentSlide] = useState(0)
  const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([])
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [galleryImages, setGalleryImages] = useState<string[]>([])
  const [heroImage, setHeroImage] = useState<string | null>(null)
  const [heroTitle, setHeroTitle] = useState('MAKAUT Alumni Portal')
  const [heroSubtitle, setHeroSubtitle] = useState('Connect with fellow graduates, discover career opportunities, and stay engaged with your alma mater through our exclusive alumni portal.')
  const [heroCTA, setHeroCTA] = useState('Get Started')
  const [announcementsImage, setAnnouncementsImage] = useState<string | null>(null)
  const [announcementsTitle, setAnnouncementsTitle] = useState<string>('')
  const [announcementsDate, setAnnouncementsDate] = useState<string>('')
  
  // Removed News states here
  
  const [eventsImage, setEventsImage] = useState<string | null>(null)
  const [eventsTitle, setEventsTitle] = useState<string>('')
  const [eventsDate, setEventsDate] = useState<string>('')
  const [aboutTitle, setAboutTitle] = useState('About Our Alumni Association')
  const [aboutDesc, setAboutDesc] = useState('Our alumni network represents thousands of successful graduates making an impact across industries. We\'re dedicated to fostering lifelong connections and supporting career growth.')
  const [stat1, setStat1] = useState({ num: '5000+', text: 'Active Alumni Members Worldwide' })
  const [stat2, setStat2] = useState({ num: '50+', text: 'Companies Hiring Through Our Portal' })
  const [stat3, setStat3] = useState({ num: '100+', text: 'Events Organized Annually' })
  const [loadingEvents, setLoadingEvents] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const cacheTimestamp = `t=${Date.now()}`
      const eventsRes = await api.get('/api/events').catch(() => ({ data: [] }))
      const announcementsRes = await api.get('/api/announcements').catch(() => ({ data: [] }))
      const galleryRes = await api.get(`/api/admin/content/gallery?${cacheTimestamp}`).catch(() => ({ data: { images: [] } }))
      const homepageRes = await api.get(`/api/admin/content/homepage?${cacheTimestamp}`).catch(() => ({ data: {} }))
      const annRes = await api.get(`/api/admin/content/sections/announcements?${cacheTimestamp}`).catch(() => ({ data: {} }))
      // Removed News API call
      const evtsRes = await api.get(`/api/admin/content/sections/events?${cacheTimestamp}`).catch(() => ({ data: {} }))
      const aboutSectionRes = await api.get(`/api/admin/content/sections/aboutsection?${cacheTimestamp}`).catch(() => ({ data: {} }))
      
      const eventsList = Array.isArray(eventsRes.data) ? eventsRes.data : []
      const announcementsList = Array.isArray(announcementsRes.data) ? announcementsRes.data : []
      const images = Array.isArray(galleryRes.data.images) ? galleryRes.data.images : []
      
      setUpcomingEvents(eventsList.slice(0, 3))
      setAnnouncements(announcementsList.slice(0, 3))
      setGalleryImages(images.length > 0 ? images : [
        'https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&h=400&fit=crop',
        'https://images.unsplash.com/photo-1517457373614-b7152f800fd1?w=800&h=400&fit=crop',
        'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&h=400&fit=crop',
        'https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&h=400&fit=crop'
      ])
      
      setHeroImage(homepageRes.data.hero_image || null)
      setHeroTitle(homepageRes.data.title || 'Your Alumni Network Awaits')
      setHeroSubtitle(homepageRes.data.subtitle || 'Connect with fellow graduates, discover career opportunities, and stay engaged with your alma mater through our exclusive alumni portal.')
      setHeroCTA(homepageRes.data.cta_text || 'Get Started')
      
      setAnnouncementsImage(annRes.data.image || null)
      setAnnouncementsTitle(annRes.data.title || 'Quick Announcements')
      setAnnouncementsDate(annRes.data.date || '')
      
      // Removed News state setters
      
      setEventsImage(evtsRes.data.image || null)
      setEventsTitle(evtsRes.data.title || 'Upcoming Events')
      setEventsDate(evtsRes.data.date || '')
      
      setAboutTitle(aboutSectionRes.data.title || 'About Our Alumni Association')
      setAboutDesc(aboutSectionRes.data.description || 'Our alumni network represents thousands of successful graduates making an impact across industries. We\'re dedicated to fostering lifelong connections and supporting career growth.')
      setStat1({ num: aboutSectionRes.data.stat1_number || '5000+', text: aboutSectionRes.data.stat1_text || 'Active Alumni Members Worldwide' })
      setStat2({ num: aboutSectionRes.data.stat2_number || '50+', text: aboutSectionRes.data.stat2_text || 'Companies Hiring Through Our Portal' })
      setStat3({ num: aboutSectionRes.data.stat3_number || '100+', text: aboutSectionRes.data.stat3_text || 'Events Organized Annually' })

    } catch (error) {
      console.error('Failed to fetch data:', error)
      setUpcomingEvents([])
      setAnnouncements([])
      setGalleryImages([
        'https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&h=400&fit=crop',
        'https://images.unsplash.com/photo-1517457373614-b7152f800fd1?w=800&h=400&fit=crop',
        'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&h=400&fit=crop',
        'https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&h=400&fit=crop'
      ])
    } finally {
      setLoadingEvents(false)
    }
  }

  const features = [
    {
      icon: Users,
      title: 'Connect with Alumni',
      description: 'Build lasting connections with graduates from all departments and batches.'
    },
    {
      icon: Briefcase,
      title: 'Job Opportunities',
      description: 'Access exclusive job postings from alumni at leading companies.'
    },
    {
      icon: Calendar,
      title: 'Events & Reunions',
      description: 'Stay updated on alumni meetups, reunions, and networking events.'
    }
  ]

  const benefits = [
    'Verified alumni network',
    'Exclusive job board',
    'Event registrations with QR tickets',
    'Department-wise networking',
    'Professional community'
  ]

  // Removed News array constant

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % galleryImages.length)
  }

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + galleryImages.length) % galleryImages.length)
  }

  // --- Animation Variants ---
  const slideUp = {
    hidden: { opacity: 0, y: 50 },
    visible: { 
      opacity: 1, 
      y: 0, 
      transition: { duration: 0.8, ease: "easeOut" } 
    }
  }

  const slideDown = {
    hidden: { opacity: 0, y: -30 },
    visible: { 
      opacity: 1, 
      y: 0, 
      transition: { duration: 0.6, ease: "easeOut" } 
    }
  }

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.2 }
    }
  }

  return (
    <div className="min-h-screen bg-sky-50 font-sans text-slate-900">
      {/* Modern Glass Header */}
      <motion.header 
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
        className="fixed top-0 w-full z-50 transition-all duration-300 backdrop-blur-md bg-white/80 border-b border-sky-100 shadow-sm"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            {/* Logo Section */}
            <Link to="/" className="flex items-center gap-3">
              <img 
                src="/logo.png" 
                alt="MAKAUT Alumni Logo" 
                className="h-12 w-auto object-contain" 
              />
              <span className="font-bold text-xl tracking-tight text-slate-800">MAKAUT<span className="text-sky-500">Alumni</span></span>
            </Link>
            
            <div className="flex items-center gap-4">
              {user && user.profile_photo_url ? (
                <Link to="/profile" className="flex items-center gap-3 group">
                  <span className="text-slate-700 font-medium hidden sm:inline group-hover:text-sky-500 transition-colors">{user.name}</span>
                  <img
                    src={user.profile_photo_url}
                    alt={user.name}
                    className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-md ring-2 ring-transparent group-hover:ring-sky-200 transition-all"
                  />
                </Link>
              ) : user ? (
                <Link to="/profile" className="flex items-center gap-3 group">
                  <span className="text-slate-700 font-medium hidden sm:inline group-hover:text-sky-500 transition-colors">{user.name}</span>
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-sky-400 to-sky-600 flex items-center justify-center text-white font-bold text-sm shadow-md">
                    {user.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                  </div>
                </Link>
              ) : null}
              
              {!user && (
                <div className="flex items-center gap-3">
                  <Link to="/login" className="px-5 py-2 text-slate-600 hover:text-sky-600 font-semibold transition-colors">
                    Login
                  </Link>
                  <Link to="/signup" className="px-5 py-2.5 bg-sky-500 text-white font-semibold rounded-full hover:bg-sky-400 hover:shadow-lg hover:shadow-sky-200 transition-all transform hover:-translate-y-0.5">
                    Get Started
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.header>

      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center pt-20 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div 
            className="w-full h-full bg-cover bg-center"
            style={{
              backgroundImage: `url('${heroImage || '/college.jpg'}')`,
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-sky-900/90 via-sky-800/50 to-sky-900/30"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full text-center">
          <motion.div 
            style={{ y: heroTextY, opacity: heroOpacity }}
            className="max-w-4xl mx-auto space-y-8"
          >
            <motion.h1 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8 }}
              className="text-5xl md:text-7xl font-extrabold text-white tracking-tight leading-tight drop-shadow-lg"
            >
              {heroTitle}
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.8 }}
              className="text-xl md:text-2xl text-sky-100 leading-relaxed font-light"
            >
              {heroSubtitle}
            </motion.p>
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.8 }}
              className="flex flex-col sm:flex-row justify-center gap-4 pt-4"
            >
              <Link 
                to="/signup" 
                className="px-8 py-4 bg-white text-sky-600 rounded-full font-bold text-lg hover:bg-sky-50 shadow-xl hover:shadow-2xl transition-all transform hover:-translate-y-1 flex items-center justify-center gap-2 group"
              >
                {heroCTA} 
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <a 
                href="#about" 
                className="px-8 py-4 bg-white/10 backdrop-blur-sm border border-white/30 text-white rounded-full font-bold text-lg hover:bg-white/20 transition-all"
              >
                Learn More
              </a>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Floating Stats Section */}
      <motion.section 
        id="about" 
        style={{ y: statsY }}
        className="relative z-20 -mt-24 px-4 sm:px-6 lg:px-8"
      >
        <div className="max-w-6xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 100 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, type: "spring", bounce: 0.4 }}
            className="bg-white rounded-3xl shadow-2xl p-8 md:p-12 grid md:grid-cols-3 gap-8 divide-y md:divide-y-0 md:divide-x divide-sky-100"
          >
            <div className="text-center px-4">
              <h3 className="text-4xl font-extrabold text-sky-500 mb-2">{stat1.num}</h3>
              <p className="text-slate-500 font-medium">{stat1.text}</p>
            </div>
            <div className="text-center px-4 pt-8 md:pt-0">
              <h3 className="text-4xl font-extrabold text-sky-500 mb-2">{stat2.num}</h3>
              <p className="text-slate-500 font-medium">{stat2.text}</p>
            </div>
            <div className="text-center px-4 pt-8 md:pt-0">
              <h3 className="text-4xl font-extrabold text-sky-500 mb-2">{stat3.num}</h3>
              <p className="text-slate-500 font-medium">{stat3.text}</p>
            </div>
          </motion.div>
        </div>
      </motion.section>

      {/* About Description */}
      <section className="py-24 bg-sky-50">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <motion.span variants={slideDown} className="text-sky-500 font-semibold tracking-wider uppercase text-sm mb-3 block">
              Who We Are
            </motion.span>
            <motion.h2 variants={slideUp} className="text-3xl md:text-4xl font-bold text-slate-900 mb-6">
              {aboutTitle}
            </motion.h2>
            <motion.p variants={slideUp} className="text-lg text-slate-600 leading-relaxed">
              {aboutDesc}
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={staggerContainer}
            className="grid md:grid-cols-3 gap-8"
          >
            {features.map((feature, index) => (
              <motion.div 
                key={index} 
                variants={slideUp}
                whileHover={{ y: -10 }}
                className="group p-8 rounded-3xl bg-sky-50/50 hover:bg-white border border-sky-100 hover:border-sky-200 hover:shadow-xl hover:shadow-sky-100 transition-all duration-300"
              >
                <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center mb-6 shadow-sm group-hover:scale-110 transition-transform duration-300">
                  <feature.icon className="w-7 h-7 text-sky-500" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                <p className="text-slate-600 leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Gallery Carousel */}
      <section className="py-20 bg-sky-50 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.h2 
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-3xl font-bold text-slate-900 mb-10 text-center"
          >
            Campus Memories
          </motion.h2>
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="relative rounded-3xl overflow-hidden shadow-2xl ring-8 ring-white"
          >
            <div className="relative h-[400px] md:h-[600px] w-full bg-slate-900">
              <motion.img
                key={currentSlide}
                initial={{ opacity: 0, scale: 1.1 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.7 }}
                src={galleryImages[currentSlide]}
                alt={`Gallery ${currentSlide + 1}`}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/30"></div>
            </div>
            
            <div className="absolute inset-0 flex items-center justify-between p-4 md:p-8">
              <button onClick={prevSlide} className="bg-white/90 hover:bg-white text-slate-900 p-3 rounded-full shadow-lg backdrop-blur-sm transition-all hover:scale-110">
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button onClick={nextSlide} className="bg-white/90 hover:bg-white text-slate-900 p-3 rounded-full shadow-lg backdrop-blur-sm transition-all hover:scale-110">
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>
            
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 p-2 bg-black/20 backdrop-blur-md rounded-full">
              {galleryImages.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentSlide(index)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    index === currentSlide ? 'bg-white w-8' : 'bg-white/40 w-2 hover:bg-white/60'
                  }`}
                />
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Announcements ONLY (News Removed) */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Announcements */}
          <div>
            {announcementsImage && (
              <motion.div 
                initial={{ clipPath: "inset(0 0 100% 0)" }}
                whileInView={{ clipPath: "inset(0 0 0% 0)" }}
                viewport={{ once: true }}
                transition={{ duration: 1, ease: "circOut" }}
                className="w-full h-48 mb-10 overflow-hidden rounded-3xl"
              >
                <img src={announcementsImage} alt="Announcements" className="w-full h-full object-cover" />
              </motion.div>
            )}
            
            <div className="flex justify-between items-end mb-8 border-b border-sky-100 pb-4">
              <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={slideUp}>
                <h2 className="text-3xl font-bold text-slate-900">{announcementsTitle}</h2>
                {announcementsDate && <p className="text-slate-500 mt-1">Updated: {new Date(announcementsDate).toLocaleDateString()}</p>}
              </motion.div>
            </div>
            
            <motion.div 
              initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer}
              className="grid md:grid-cols-3 gap-6"
            >
              {announcements.length > 0 ? (
                announcements.map((ann) => (
                  <motion.div 
                    key={ann._id} 
                    variants={slideUp}
                    whileHover={{ y: -5 }}
                    className="group bg-sky-50 rounded-2xl p-6 border border-sky-100 hover:border-sky-400 hover:shadow-xl transition-all duration-300"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="p-2 bg-white rounded-lg shadow-sm">
                        <MessageSquare className="w-5 h-5 text-sky-500" />
                      </div>
                      <span className="text-xs font-semibold text-slate-400">
                        {new Date(ann.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-900 text-lg mb-2 group-hover:text-sky-600 transition-colors">{ann.title}</h3>
                    <p className="text-slate-600 text-sm line-clamp-3 leading-relaxed">{ann.content}</p>
                  </motion.div>
                ))
              ) : (
                <div className="col-span-3 text-center py-12 bg-sky-50 rounded-2xl border border-dashed border-sky-200">
                  <p className="text-slate-400">No active announcements</p>
                </div>
              )}
            </motion.div>
          </div>
          
          {/* News Section Removed */}

        </div>
      </section>

      {/* Events Section */}
      <section className="py-20 bg-sky-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-10">
             <motion.div initial="hidden" whileInView="visible" variants={slideUp} viewport={{ once: true }}>
                <h2 className="text-3xl font-bold text-slate-900">{eventsTitle}</h2>
                <p className="text-slate-500 mt-2">Join us at our upcoming meetups</p>
             </motion.div>
          </div>

          {eventsImage && (
            <div className="w-full h-48 mb-10 overflow-hidden rounded-3xl">
              <img src={eventsImage} alt="Events" className="w-full h-full object-cover" />
            </div>
          )}

          {loadingEvents ? (
             <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-sky-500"></div>
             </div>
          ) : upcomingEvents.length > 0 ? (
            <motion.div 
              initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer}
              className="grid md:grid-cols-3 gap-6"
            >
              {upcomingEvents.map((event) => (
                <motion.div 
                  key={event._id} 
                  variants={slideUp}
                  whileHover={{ scale: 1.02 }}
                  className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full border border-sky-100 group"
                >
                  {/* Clickable Image Link */}
                  <Link to={`/events/${event._id}`} className="h-48 relative overflow-hidden block">
                      <img 
                        src={event.image || "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&q=80&w=800"} 
                        alt={event.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
                      
                      <div className="absolute bottom-0 left-0 p-6 w-full">
                        <span className="absolute top-4 right-4 bg-sky-500/90 backdrop-blur-md text-white px-3 py-1 rounded-full text-xs font-medium shadow-lg">
                          Upcoming
                        </span>
                        <h3 className="text-xl font-bold text-white leading-snug drop-shadow-md">{event.title}</h3>
                      </div>
                  </Link>
                  
                  <div className="p-6 flex-1 flex flex-col">
                    <div className="space-y-4 mb-6">
                      <div className="flex items-start gap-3">
                        <Calendar className="w-5 h-5 text-sky-500 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-slate-900">Date</p>
                          <p className="text-slate-600 text-sm">{new Date(event.event_date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <MapPin className="w-5 h-5 text-sky-500 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-slate-900">Location</p>
                          <p className="text-slate-600 text-sm">{event.location}</p>
                        </div>
                      </div>
                    </div>
                    <div className="mt-auto pt-4 border-t border-sky-100 flex justify-between items-center">
                      <span className="inline-flex items-center rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-medium text-sky-700">
                        {event.department}
                      </span>
                      <Link to={`/events/${event._id}`} className="text-sky-500 text-sm font-semibold hover:underline">Details &rarr;</Link>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <div className="text-center py-16 bg-white rounded-3xl border border-sky-100">
               <Calendar className="w-12 h-12 text-sky-200 mx-auto mb-4" />
               <p className="text-slate-500">No upcoming events scheduled</p>
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="relative bg-sky-950 rounded-[2.5rem] p-8 md:p-16 overflow-hidden"
          >
            <motion.div 
              animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 0] }} 
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }} 
              className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-sky-500/20 rounded-full blur-3xl"
            ></motion.div>
            
            <div className="relative z-10 grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <motion.h2 
                  variants={slideUp} initial="hidden" whileInView="visible" viewport={{ once: true }}
                  className="text-3xl md:text-5xl font-bold text-white mb-6 leading-tight"
                >
                  Ready to Reconnect?
                </motion.h2>
                <p className="text-lg text-sky-200 mb-8 max-w-md">
                  Join a thriving community of graduates. Verify your registration number to unlock exclusive alumni benefits today.
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Link to="/signup" className="btn bg-sky-500 hover:bg-sky-400 text-white px-8 py-4 rounded-xl font-bold text-center transition-transform active:scale-95 shadow-lg shadow-sky-500/25">
                    Create Account
                  </Link>
                  <Link to="/login" className="btn bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white px-8 py-4 rounded-xl font-bold text-center border border-white/10 transition-colors">
                    Member Login
                  </Link>
                </div>
              </div>
              
              <div className="bg-white/5 backdrop-blur-md rounded-2xl p-8 border border-white/10">
                <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-sky-400" />
                  Membership Benefits
                </h3>
                <ul className="space-y-4">
                  {benefits.map((benefit, index) => (
                    <motion.li 
                      key={index} 
                      initial={{ opacity: 0, x: 20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-center gap-3 text-sky-100"
                    >
                      <div className="w-1.5 h-1.5 rounded-full bg-sky-400 flex-shrink-0"></div>
                      <span>{benefit}</span>
                    </motion.li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-sky-50 border-t border-sky-200 pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
           <div className="grid md:grid-cols-4 gap-12 mb-12">
            <div className="col-span-1 md:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <img 
                  src="/logo.png" 
                  alt="Alumni Portal Logo" 
                  className="h-8 w-auto object-contain" 
                />
                <span className="font-bold text-lg text-slate-900">Alumni Portal</span>
              </div>
              <p className="text-slate-500 text-sm leading-relaxed">
                Building bridges between past, present, and future. Your gateway to the global alumni network.
              </p>
            </div>
            
            <div>
              <h4 className="font-bold text-slate-900 mb-4">Platform</h4>
              <ul className="space-y-2 text-sm text-slate-600">
                <li><Link to="/login" className="hover:text-sky-600 transition-colors">Login</Link></li>
                <li><Link to="/signup" className="hover:text-sky-600 transition-colors">Register</Link></li>
                <li><Link to="/profile" className="hover:text-sky-600 transition-colors">My Profile</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-bold text-slate-900 mb-4">Resources</h4>
              <ul className="space-y-2 text-sm text-slate-600">
                <li><a href="#" className="hover:text-sky-600 transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-sky-600 transition-colors">Mentorship</a></li>
                <li><a href="#" className="hover:text-sky-600 transition-colors">Events Calendar</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-bold text-slate-900 mb-4">Connect</h4>
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="flex items-center gap-2">
                   <ExternalLink className="w-3 h-3" />
                   <a href="mailto:alumni@college.edu" className="hover:text-sky-600 transition-colors">alumni@college.edu</a>
                </li>
                <li>
                  <a href="#" className="hover:text-sky-600 transition-colors">LinkedIn Group</a>
                </li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-sky-200 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-slate-400 text-sm">
              &copy; {new Date().getFullYear()} Alumni Portal. All rights reserved.
            </p>
            <div className="flex gap-6 text-sm text-slate-500">
              <a href="#" className="hover:text-sky-600 transition-colors">Privacy</a>
              <a href="#" className="hover:text-sky-600 transition-colors">Terms</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default Landing