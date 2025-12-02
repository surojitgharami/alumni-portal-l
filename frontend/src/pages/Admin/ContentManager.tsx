import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../services/api'
import { 
  Loader2, AlertCircle, CheckCircle, Upload, Save, ChevronDown, 
  ArrowLeft, Layout, BarChart3, Megaphone, Newspaper, Calendar, 
  Heart, Image as ImageIcon, ChevronUp 
} from 'lucide-react'
import AdminLayout from '../../components/AdminLayout'

interface ContentData {
  title: string
  subtitle: string
  description: string
  cta_text: string
  hero_image: string | null
}

interface GalleryData {
  images: (string | null)[]
}

export default function ContentManager() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['homepage']))

  const [content, setContent] = useState<ContentData>({
    title: '',
    subtitle: '',
    description: '',
    cta_text: '',
    hero_image: null
  })

  const [sections, setSections] = useState({
    about: { title: '', content: '', image: null },
    contact: { title: '', content: '', image: null },
    features: { title: '', content: '', image: null },
    announcements: { title: '', date: '', image: null },
    news: { title: '', date: '', image: null },
    events: { title: '', date: '', image: null },
    aboutsection: { 
      title: '', 
      description: '', 
      stat1_number: '', 
      stat1_text: '', 
      stat2_number: '', 
      stat2_text: '', 
      stat3_number: '', 
      stat3_text: '' 
    },
    donationimpact: {
      total_donated: '',
      scholarships_awarded: '',
      events_organized: ''
    }
  })

  const [gallery, setGallery] = useState<GalleryData>({
    images: []
  })

  useEffect(() => {
    fetchContent()
  }, [])

  const fetchContent = async () => {
    try {
      setLoading(true)
      const homepage = await api.get('/api/admin/content/homepage')
      setContent(homepage.data)
      
      const aboutSection = await api.get('/api/admin/content/sections/about')
      const contactSection = await api.get('/api/admin/content/sections/contact')
      const featuresSection = await api.get('/api/admin/content/sections/features')
      const announcementsSection = await api.get('/api/admin/content/sections/announcements')
      const newsSection = await api.get('/api/admin/content/sections/news')
      const eventsSection = await api.get('/api/admin/content/sections/events')
      const aboutSectionData = await api.get('/api/admin/content/sections/aboutsection')
      const donationimpactSection = await api.get('/api/admin/content/sections/donationimpact')
      
      setSections({
        about: aboutSection.data,
        contact: contactSection.data,
        features: featuresSection.data,
        announcements: announcementsSection.data,
        news: newsSection.data,
        events: eventsSection.data,
        aboutsection: aboutSectionData.data,
        donationimpact: donationimpactSection.data
      })

      const galleryData = await api.get('/api/admin/content/gallery')
      setGallery(galleryData.data)
    } catch (err) {
      setError('Failed to load content')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, section: string) => {
    const file = e.target.files?.[0]
    if (!file) return

    setSaving(true)
    try {
      const reader = new FileReader()
      reader.readAsDataURL(file)
      reader.onload = () => {
        if (section === 'homepage') {
           setContent({ ...content, hero_image: reader.result as string })
        } else {
           setSections({
            ...sections,
            [section]: { ...sections[section as keyof typeof sections], image: reader.result }
          })
        }
      }
      setSuccess('Image uploaded locally. Click save to persist.')
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError('Failed to upload image')
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  const handleGalleryUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.readAsDataURL(file)
      reader.onload = () => setGallery({ images: [...gallery.images, reader.result as string] })
    }
  }

  const handleRemoveGalleryImage = (index: number) => {
    const newImages = gallery.images.filter((_, i) => i !== index)
    setGallery({ images: newImages })
  }

  const handleSaveHomepage = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    try {
      await api.post('/api/admin/content/homepage', content)
      setSuccess('Homepage content saved successfully')
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError('Failed to save content')
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  const handleSaveSection = async (e: React.FormEvent, sectionKey: string) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    try {
      const sectionData = sections[sectionKey as keyof typeof sections]
      const payload: any = {
        section_name: sectionKey,
        ...sectionData
      }
      
      await api.post('/api/admin/content/sections', payload)
      setSuccess(`${sectionKey} section saved successfully`)
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError('Failed to save section')
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  const handleSaveGallery = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    try {
      const filteredImages = gallery.images.filter(img => img !== null && img !== undefined)
      if (filteredImages.length === 0) {
        setError('Please add at least one image to the gallery')
        setSaving(false)
        return
      }
      await api.post('/api/admin/content/gallery', { images: filteredImages })
      setSuccess('Gallery images saved successfully')
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError('Failed to save gallery images')
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  const toggleSection = (section: string) => {
    const newExpanded = new Set(expandedSections)
    if (newExpanded.has(section)) {
      newExpanded.delete(section)
    } else {
      newExpanded.add(section)
    }
    setExpandedSections(newExpanded)
  }

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-[80vh]">
          <Loader2 className="w-10 h-10 animate-spin text-sky-600" />
        </div>
      </AdminLayout>
    )
  }

  const SectionCard = ({ 
    id, 
    title, 
    icon: Icon, 
    children 
  }: { 
    id: string, 
    title: string, 
    icon: any, 
    children: React.ReactNode 
  }) => {
    const isOpen = expandedSections.has(id)
    return (
      <div className={`bg-white rounded-2xl border transition-all duration-300 overflow-hidden ${isOpen ? 'border-sky-200 shadow-lg shadow-sky-100' : 'border-slate-200 hover:border-sky-200'}`}>
        <button
          onClick={() => toggleSection(id)}
          className={`w-full px-6 py-5 flex items-center justify-between transition-colors ${isOpen ? 'bg-sky-50/50' : 'hover:bg-slate-50'}`}
        >
          <div className="flex items-center gap-4">
            <div className={`p-2 rounded-xl ${isOpen ? 'bg-sky-100 text-sky-600' : 'bg-slate-100 text-slate-500'}`}>
              <Icon className="w-5 h-5" />
            </div>
            <span className={`font-bold text-lg ${isOpen ? 'text-sky-900' : 'text-slate-700'}`}>{title}</span>
          </div>
          {isOpen ? <ChevronUp className="w-5 h-5 text-sky-500" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
        </button>
        
        {isOpen && (
          <div className="p-6 border-t border-sky-100 animate-in slide-in-from-top-2">
            {children}
          </div>
        )}
      </div>
    )
  }

  const InputField = ({ label, value, onChange, placeholder, type = "text" }: any) => (
    <div>
      <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">{label}</label>
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent focus:bg-white transition-all outline-none font-medium text-slate-800"
      />
    </div>
  )

  const TextAreaField = ({ label, value, onChange, placeholder, rows = 3 }: any) => (
    <div>
      <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">{label}</label>
      <textarea
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent focus:bg-white transition-all outline-none resize-none font-medium text-slate-800"
      />
    </div>
  )

  return (
    <AdminLayout>
      <div className="max-w-5xl mx-auto py-8">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Content Management</h1>
            <p className="text-slate-500 mt-1">Customize your portal's look and feel</p>
          </div>
          <button onClick={() => navigate('/admin/dashboard')} className="flex items-center gap-2 text-slate-500 hover:text-sky-600 font-medium transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </button>
        </div>

        {/* Notifications */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl flex items-center gap-3 text-red-700">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p className="font-medium">{error}</p>
          </div>
        )}
        {success && (
          <div className="mb-6 p-4 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center gap-3 text-emerald-700">
            <CheckCircle className="w-5 h-5 flex-shrink-0" />
            <p className="font-medium">{success}</p>
          </div>
        )}

        <div className="space-y-6">
          
          {/* 1. Homepage Hero */}
          <SectionCard id="homepage" title="Homepage Hero" icon={Layout}>
            <form onSubmit={handleSaveHomepage} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <InputField 
                  label="Main Title" 
                  value={content.title} 
                  onChange={(e: any) => setContent({ ...content, title: e.target.value })} 
                />
                <InputField 
                  label="Subtitle" 
                  value={content.subtitle} 
                  onChange={(e: any) => setContent({ ...content, subtitle: e.target.value })} 
                />
              </div>
              <TextAreaField 
                label="Description" 
                value={content.description} 
                onChange={(e: any) => setContent({ ...content, description: e.target.value })} 
              />
              <InputField 
                label="CTA Button Text" 
                value={content.cta_text} 
                onChange={(e: any) => setContent({ ...content, cta_text: e.target.value })} 
              />
              
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Hero Image</label>
                <div className="flex gap-6 items-start">
                  {content.hero_image && (
                    <div className="w-40 h-24 rounded-lg overflow-hidden border border-slate-200 shadow-sm shrink-0">
                      <img src={content.hero_image} alt="Hero" className="w-full h-full object-cover" />
                    </div>
                  )}
                  <label className="flex-1 border-2 border-dashed border-slate-300 rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer hover:border-sky-400 hover:bg-sky-50 transition-all group">
                    <Upload className="w-8 h-8 text-slate-400 group-hover:text-sky-500 mb-2" />
                    <span className="text-sm font-medium text-slate-600">Upload New Image</span>
                    <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'homepage')} disabled={saving} className="hidden" />
                  </label>
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <button type="submit" disabled={saving} className="flex items-center gap-2 px-6 py-2.5 bg-sky-600 text-white rounded-xl hover:bg-sky-700 transition disabled:opacity-50 font-bold shadow-lg shadow-sky-200">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save Changes
                </button>
              </div>
            </form>
          </SectionCard>

          {/* 2. About Stats */}
          <SectionCard id="aboutsection" title="Statistics Section" icon={BarChart3}>
            <form onSubmit={(e) => handleSaveSection(e, 'aboutsection')} className="space-y-6">
              <InputField 
                label="Section Title" 
                value={sections.aboutsection.title} 
                onChange={(e: any) => setSections({ ...sections, aboutsection: { ...sections.aboutsection, title: e.target.value } })} 
              />
              <TextAreaField 
                label="Description" 
                value={sections.aboutsection.description} 
                onChange={(e: any) => setSections({ ...sections, aboutsection: { ...sections.aboutsection, description: e.target.value } })} 
              />
              
              <div className="grid grid-cols-3 gap-6 p-6 bg-slate-50 rounded-xl border border-slate-200">
                <div className="space-y-3">
                  <p className="text-sm font-bold text-sky-600 border-b border-slate-200 pb-2">Statistic 1</p>
                  <InputField label="Number" value={sections.aboutsection.stat1_number} onChange={(e: any) => setSections({ ...sections, aboutsection: { ...sections.aboutsection, stat1_number: e.target.value } })} />
                  <InputField label="Label" value={sections.aboutsection.stat1_text} onChange={(e: any) => setSections({ ...sections, aboutsection: { ...sections.aboutsection, stat1_text: e.target.value } })} />
                </div>
                <div className="space-y-3">
                  <p className="text-sm font-bold text-emerald-600 border-b border-slate-200 pb-2">Statistic 2</p>
                  <InputField label="Number" value={sections.aboutsection.stat2_number} onChange={(e: any) => setSections({ ...sections, aboutsection: { ...sections.aboutsection, stat2_number: e.target.value } })} />
                  <InputField label="Label" value={sections.aboutsection.stat2_text} onChange={(e: any) => setSections({ ...sections, aboutsection: { ...sections.aboutsection, stat2_text: e.target.value } })} />
                </div>
                <div className="space-y-3">
                  <p className="text-sm font-bold text-violet-600 border-b border-slate-200 pb-2">Statistic 3</p>
                  <InputField label="Number" value={sections.aboutsection.stat3_number} onChange={(e: any) => setSections({ ...sections, aboutsection: { ...sections.aboutsection, stat3_number: e.target.value } })} />
                  <InputField label="Label" value={sections.aboutsection.stat3_text} onChange={(e: any) => setSections({ ...sections, aboutsection: { ...sections.aboutsection, stat3_text: e.target.value } })} />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button type="submit" disabled={saving} className="flex items-center gap-2 px-6 py-2.5 bg-sky-600 text-white rounded-xl hover:bg-sky-700 transition disabled:opacity-50 font-bold shadow-lg shadow-sky-200">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save Stats
                </button>
              </div>
            </form>
          </SectionCard>

          {/* 3. Dynamic Sections Grid */}
          <div className="grid md:grid-cols-2 gap-6">
            
            {/* Announcements */}
            <SectionCard id="announcements" title="Announcements" icon={Megaphone}>
              <form onSubmit={(e) => handleSaveSection(e, 'announcements')} className="space-y-4">
                <InputField label="Title" value={sections.announcements.title} onChange={(e: any) => setSections({ ...sections, announcements: { ...sections.announcements, title: e.target.value } })} />
                <InputField type="date" label="Date" value={sections.announcements.date} onChange={(e: any) => setSections({ ...sections, announcements: { ...sections.announcements, date: e.target.value } })} />
                
                <div className="flex justify-end">
                  <button type="submit" disabled={saving} className="px-4 py-2 bg-sky-600 text-white rounded-lg text-sm font-bold hover:bg-sky-700">Save</button>
                </div>
              </form>
            </SectionCard>

            {/* News */}
            <SectionCard id="news" title="News Updates" icon={Newspaper}>
              <form onSubmit={(e) => handleSaveSection(e, 'news')} className="space-y-4">
                <InputField label="Headline" value={sections.news.title} onChange={(e: any) => setSections({ ...sections, news: { ...sections.news, title: e.target.value } })} />
                <InputField type="date" label="Date" value={sections.news.date} onChange={(e: any) => setSections({ ...sections, news: { ...sections.news, date: e.target.value } })} />
                
                <div className="flex justify-end">
                  <button type="submit" disabled={saving} className="px-4 py-2 bg-sky-600 text-white rounded-lg text-sm font-bold hover:bg-sky-700">Save</button>
                </div>
              </form>
            </SectionCard>

            {/* Events */}
            <SectionCard id="events" title="Featured Event" icon={Calendar}>
              <form onSubmit={(e) => handleSaveSection(e, 'events')} className="space-y-4">
                <InputField label="Event Name" value={sections.events.title} onChange={(e: any) => setSections({ ...sections, events: { ...sections.events, title: e.target.value } })} />
                <InputField type="date" label="Event Date" value={sections.events.date} onChange={(e: any) => setSections({ ...sections, events: { ...sections.events, date: e.target.value } })} />
                
                <div className="flex justify-end">
                  <button type="submit" disabled={saving} className="px-4 py-2 bg-sky-600 text-white rounded-lg text-sm font-bold hover:bg-sky-700">Save</button>
                </div>
              </form>
            </SectionCard>

            {/* Donations */}
            <SectionCard id="donationimpact" title="Donation Impact" icon={Heart}>
              <form onSubmit={(e) => handleSaveSection(e, 'donationimpact')} className="space-y-4">
                <InputField type="number" label="Total Donated (₹)" value={(sections.donationimpact as any).total_donated} onChange={(e: any) => setSections({ ...sections, donationimpact: { ...(sections.donationimpact as any), total_donated: e.target.value } })} />
                <div className="grid grid-cols-2 gap-4">
                  <InputField type="number" label="Scholarships" value={(sections.donationimpact as any).scholarships_awarded} onChange={(e: any) => setSections({ ...sections, donationimpact: { ...(sections.donationimpact as any), scholarships_awarded: e.target.value } })} />
                  <InputField type="number" label="Events" value={(sections.donationimpact as any).events_organized} onChange={(e: any) => setSections({ ...sections, donationimpact: { ...(sections.donationimpact as any), events_organized: e.target.value } })} />
                </div>
                
                <div className="flex justify-end">
                  <button type="submit" disabled={saving} className="px-4 py-2 bg-sky-600 text-white rounded-lg text-sm font-bold hover:bg-sky-700">Save</button>
                </div>
              </form>
            </SectionCard>
          </div>

          {/* 4. Gallery Manager */}
          <SectionCard id="gallery" title="Gallery & Photos" icon={ImageIcon}>
            <form onSubmit={handleSaveGallery} className="space-y-6">
              {gallery.images.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {gallery.images.map((image, idx) => (
                    <div key={idx} className="relative group aspect-square rounded-xl overflow-hidden shadow-sm border border-slate-200">
                      <img src={image || ''} alt={`Gallery ${idx}`} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <button type="button" onClick={() => handleRemoveGalleryImage(idx)} className="bg-white/90 text-red-600 p-2 rounded-full hover:scale-110 transition-transform">
                          <XIcon className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              <label className="block border-2 border-dashed border-sky-300 bg-sky-50/50 rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer hover:bg-sky-50 hover:border-sky-400 transition-colors">
                <div className="p-3 bg-sky-100 rounded-full text-sky-500 mb-3">
                  <ImageIcon className="w-6 h-6" />
                </div>
                <span className="font-bold text-slate-700">Click to Add Photos</span>
                <span className="text-xs text-slate-400 mt-1">Supports JPG, PNG</span>
                <input type="file" accept="image/*" onChange={handleGalleryUpload} disabled={saving} className="hidden" />
              </label>

              <div className="flex justify-end pt-4">
                <button type="submit" disabled={saving} className="flex items-center gap-2 px-6 py-2.5 bg-sky-600 text-white rounded-xl hover:bg-sky-700 transition disabled:opacity-50 font-bold shadow-lg shadow-sky-200">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save Gallery
                </button>
              </div>
            </form>
          </SectionCard>

        </div>
      </div>
    </AdminLayout>
  )
}

// Helper component for X icon since it wasn't imported in original Lucid imports
function XIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M18 6 6 18"/><path d="m6 6 18 18"/>
    </svg>
  )
}