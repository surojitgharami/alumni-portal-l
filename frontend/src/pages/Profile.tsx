import { useState, useEffect } from 'react'
import { useAuth } from '../App'
import api from '../services/api'
import { 
  Loader2, AlertCircle, CheckCircle, Lock, Upload, Plus, Award, 
  FileText, MapPin, Calendar, Briefcase, User, Phone, Mail, 
  Linkedin, Facebook, Instagram, Globe, Edit2, X, Save, Camera
} from 'lucide-react'
import Badge from '../components/Badge'

interface Achievement {
  _id?: string
  title: string
  description: string
  certification_url: string
  date: string
}

interface ProfileData {
  id: string
  name: string
  dob: string
  email: string
  phone: string
  registration_number: string
  passout_year: number
  department: string
  role: string
  membership_status: string
  profile_photo_url?: string
  resume_url?: string
  guardian_name?: string
  nationality?: string
  gender?: string
  marital_status?: string
  employment_status?: string
  employer_name?: string
  highest_qualification?: string
  address?: string
  social_media?: {
    linkedin?: string
    facebook?: string
    instagram?: string
  }
  professional?: {
    workplace: string
    designation: string
    industry: string
    skills: string[]
  }
  achievements: Achievement[]
}

export default function Profile() {
  const { user } = useAuth()
  const [profile, setProfile] = useState<ProfileData | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [editMode, setEditMode] = useState(false)
  const [addingAchievement, setAddingAchievement] = useState(false)

  const [form, setForm] = useState({
    name: '',
    phone: '',
    dob: '',
    guardian_name: '',
    nationality: '',
    gender: '',
    marital_status: '',
    employment_status: '',
    employer_name: '',
    highest_qualification: '',
    address: '',
    linkedin: '',
    facebook: '',
    instagram: '',
    workplace: '',
    designation: '',
    industry: '',
    skills: ''
  })

  const [achievement, setAchievement] = useState({
    title: '',
    description: ''
  })

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      const response = await api.get('/api/profile')
      setProfile(response.data)
      setForm({
        name: response.data.name,
        phone: response.data.phone,
        dob: response.data.dob,
        guardian_name: response.data.guardian_name || '',
        nationality: response.data.nationality || '',
        gender: response.data.gender || '',
        marital_status: response.data.marital_status || '',
        employment_status: response.data.employment_status || '',
        employer_name: response.data.employer_name || '',
        highest_qualification: response.data.highest_qualification || '',
        address: response.data.address || '',
        linkedin: response.data.social_media?.linkedin || '',
        facebook: response.data.social_media?.facebook || '',
        instagram: response.data.social_media?.instagram || '',
        workplace: response.data.professional?.workplace || '',
        designation: response.data.professional?.designation || '',
        industry: response.data.professional?.industry || '',
        skills: response.data.professional?.skills?.join(', ') || ''
      })
    } catch (err) {
      setError('Failed to load profile')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      setSaving(true)
      const formData = new FormData()
      formData.append('file', file)

      const response = await api.post('/api/profile/upload-photo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })

      if (response.data.success) {
        await fetchProfile()
        setSuccess('Photo uploaded successfully')
        setTimeout(() => setSuccess(''), 3000)
      }
    } catch (err) {
      setError('Failed to upload photo')
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      setSaving(true)
      const formData = new FormData()
      formData.append('file', file)

      const response = await api.post('/api/profile/upload-resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })

      if (response.data.success) {
        await fetchProfile()
        setSuccess('Resume uploaded successfully')
        setTimeout(() => setSuccess(''), 3000)
      }
    } catch (err) {
      setError('Failed to upload resume')
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const skillsArray = form.skills
        .split(',')
        .map(s => s.trim())
        .filter(s => s.length > 0)

      await api.put('/api/profile', {
        name: form.name,
        phone: form.phone,
        dob: form.dob,
        guardian_name: form.guardian_name,
        nationality: form.nationality,
        gender: form.gender,
        marital_status: form.marital_status,
        employment_status: form.employment_status,
        employer_name: form.employer_name,
        highest_qualification: form.highest_qualification,
        address: form.address,
        social_media: {
          linkedin: form.linkedin,
          facebook: form.facebook,
          instagram: form.instagram
        },
        workplace: form.workplace,
        designation: form.designation,
        industry: form.industry,
        skills: skillsArray
      })

      await fetchProfile()
      setEditMode(false)
      setSuccess('Profile updated successfully')
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError('Failed to update profile')
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  const handleAddAchievement = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    try {
      await api.post('/api/profile/achievement', {
        title: achievement.title,
        description: achievement.description,
        date: new Date().toISOString()
      })

      await fetchProfile()
      setAchievement({ title: '', description: '' })
      setAddingAchievement(false)
      setSuccess('Achievement added successfully')
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError('Failed to add achievement')
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-sky-50">
        <Loader2 className="w-10 h-10 animate-spin text-sky-600" />
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-sky-50">
        <div className="text-center text-red-500 font-semibold">Failed to load profile</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-sky-50 pb-12">
      
      {/* 1. Gradient Cover Banner */}
      <div className="h-60 bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-600 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        <div className="absolute top-10 right-10 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 relative -mt-24 z-10">
        
        {/* Notifications */}
        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 text-red-700 shadow-lg animate-in slide-in-from-top-2">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <p>{error}</p>
          </div>
        )}
        {success && (
          <div className="mb-4 p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-3 text-emerald-700 shadow-lg animate-in slide-in-from-top-2">
            <CheckCircle className="w-5 h-5 shrink-0" />
            <p>{success}</p>
          </div>
        )}

        {/* 2. Main Profile Card */}
        <div className="bg-white rounded-[2rem] shadow-xl border border-sky-100 p-6 md:p-8 flex flex-col md:flex-row items-start md:items-end gap-6 mb-8 relative">
          
          {/* Avatar */}
          <div className="relative group shrink-0 mx-auto md:mx-0">
            <div className="w-32 h-32 md:w-40 md:h-40 rounded-full border-4 border-white shadow-lg bg-sky-100 overflow-hidden relative">
              {profile.profile_photo_url ? (
                <img src={profile.profile_photo_url} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-sky-400 to-blue-600 text-white text-5xl font-bold">
                  {profile.name.charAt(0)}
                </div>
              )}
              {/* Overlay for upload */}
              <label className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                <Camera className="w-8 h-8 text-white" />
                <input type="file" accept="image/*" onChange={handlePhotoUpload} disabled={saving} className="hidden" />
              </label>
            </div>
            <div className="absolute bottom-2 right-2 bg-emerald-500 w-5 h-5 rounded-full border-2 border-white" title="Online"></div>
          </div>

          {/* Info */}
          <div className="flex-1 text-center md:text-left w-full">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
              <div>
                <h1 className="text-3xl font-bold text-slate-900 mb-1">{profile.name}</h1>
                <p className="text-lg text-slate-500 font-medium flex items-center justify-center md:justify-start gap-2">
                  {profile.professional?.designation ? (
                    <>
                      <Briefcase className="w-4 h-4 text-sky-500" />
                      {profile.professional.designation} at {profile.professional.workplace}
                    </>
                  ) : (
                    <span className="italic text-slate-400">Add current position</span>
                  )}
                </p>
              </div>
              
              {!editMode ? (
                <button
                  onClick={() => setEditMode(true)}
                  className="px-6 py-2.5 bg-sky-500 hover:bg-sky-600 text-white font-bold rounded-xl shadow-lg shadow-sky-200 hover:shadow-sky-300 transition-all flex items-center justify-center gap-2"
                >
                  <Edit2 className="w-4 h-4" /> Edit Profile
                </button>
              ) : (
                <div className="flex gap-2 justify-center">
                  <button
                    onClick={() => setEditMode(false)}
                    className="px-4 py-2 border border-slate-300 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-colors flex items-center gap-2"
                  >
                    <X className="w-4 h-4" /> Cancel
                  </button>
                  <button
                    onClick={handleSaveProfile}
                    disabled={saving}
                    className="px-6 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl shadow-lg shadow-emerald-200 transition-all flex items-center gap-2"
                  >
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save
                  </button>
                </div>
              )}
            </div>

            <div className="flex flex-wrap justify-center md:justify-start gap-2 mt-4">
              <span className={`px-3 py-1 rounded-full text-xs font-bold border ${profile.role === 'alumni' ? 'bg-indigo-50 text-indigo-600 border-indigo-100' : 'bg-pink-50 text-pink-600 border-pink-100'}`}>
                {profile.role.toUpperCase()}
              </span>
              {profile.role !== 'faculty' && (
                <span className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center gap-1 ${profile.membership_status === 'active' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100'}`}>
                  {profile.membership_status === 'active' ? <CheckCircle className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                  {profile.membership_status === 'active' ? 'Verified Member' : 'Pending Membership'}
                </span>
              )}
              {profile.address && (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-50 text-slate-600 border border-slate-200 flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> {profile.address.split(',')[0]}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* 3. Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* LEFT COLUMN */}
          <div className="space-y-8">
            
            {/* Contact & Socials */}
            <div className="bg-white rounded-[1.5rem] shadow-lg shadow-slate-100 border border-slate-100 p-6">
              <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                <User className="w-5 h-5 text-sky-500" /> Contact Info
              </h3>
              
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-sky-50/50 rounded-xl">
                  <div className="p-2 bg-white rounded-lg shadow-sm text-sky-600"><Mail className="w-4 h-4" /></div>
                  <div className="overflow-hidden">
                    <p className="text-xs text-slate-400 font-bold uppercase">Email</p>
                    <p className="text-sm font-medium text-slate-800 truncate" title={profile.email}>{profile.email}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 p-3 bg-sky-50/50 rounded-xl">
                  <div className="p-2 bg-white rounded-lg shadow-sm text-sky-600"><Phone className="w-4 h-4" /></div>
                  <div>
                    <p className="text-xs text-slate-400 font-bold uppercase">Phone</p>
                    {editMode ? (
                      <input 
                        type="text" 
                        value={form.phone} 
                        onChange={(e) => setForm({...form, phone: e.target.value})}
                        className="bg-white border border-sky-200 rounded px-2 py-1 text-sm w-full mt-1"
                      />
                    ) : (
                      <p className="text-sm font-medium text-slate-800">{profile.phone || 'N/A'}</p>
                    )}
                  </div>
                </div>

                {profile.role !== 'faculty' && (
                  <div className="flex items-center gap-3 p-3 bg-sky-50/50 rounded-xl">
                    <div className="p-2 bg-white rounded-lg shadow-sm text-sky-600"><Lock className="w-4 h-4" /></div>
                    <div>
                      <p className="text-xs text-slate-400 font-bold uppercase">Registration No</p>
                      <p className="text-sm font-bold text-slate-800 font-mono">{profile.registration_number}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Social Links */}
              <div className="mt-6 pt-6 border-t border-slate-100">
                <h4 className="text-xs font-bold text-slate-400 uppercase mb-3">Social Profiles</h4>
                {editMode ? (
                  <div className="space-y-2">
                    <input placeholder="LinkedIn URL" value={form.linkedin} onChange={e => setForm({...form, linkedin: e.target.value})} className="w-full text-xs p-2 border rounded" />
                    <input placeholder="Twitter/X URL" value={form.facebook} onChange={e => setForm({...form, facebook: e.target.value})} className="w-full text-xs p-2 border rounded" />
                    <input placeholder="Instagram URL" value={form.instagram} onChange={e => setForm({...form, instagram: e.target.value})} className="w-full text-xs p-2 border rounded" />
                  </div>
                ) : (
                  <div className="flex gap-2">
                    {profile.social_media?.linkedin && (
                      <a href={profile.social_media.linkedin} target="_blank" rel="noreferrer" className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-600 hover:text-white transition-colors"><Linkedin className="w-5 h-5" /></a>
                    )}
                    {profile.social_media?.facebook && (
                      <a href={profile.social_media.facebook} target="_blank" rel="noreferrer" className="p-2 bg-sky-50 text-sky-500 rounded-lg hover:bg-sky-500 hover:text-white transition-colors"><Globe className="w-5 h-5" /></a>
                    )}
                    {profile.social_media?.instagram && (
                      <a href={profile.social_media.instagram} target="_blank" rel="noreferrer" className="p-2 bg-pink-50 text-pink-600 rounded-lg hover:bg-pink-600 hover:text-white transition-colors"><Instagram className="w-5 h-5" /></a>
                    )}
                    {!profile.social_media?.linkedin && !profile.social_media?.facebook && !profile.social_media?.instagram && (
                      <span className="text-sm text-slate-400 italic">No social links added</span>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Resume Card */}
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-[1.5rem] shadow-xl p-6 text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl -mr-10 -mt-10"></div>
              <div className="relative z-10">
                <h3 className="text-lg font-bold mb-1 flex items-center gap-2"><FileText className="w-5 h-5" /> Resume</h3>
                <p className="text-slate-400 text-sm mb-4">Keep your professional profile updated.</p>
                
                {profile.resume_url ? (
                  <div className="mb-4 p-3 bg-white/10 rounded-xl border border-white/10 flex items-center justify-between">
                    <span className="text-sm font-medium text-emerald-300 flex items-center gap-2"><CheckCircle className="w-4 h-4" /> Uploaded</span>
                    <a href={profile.resume_url} download className="text-xs font-bold text-white hover:underline">Download</a>
                  </div>
                ) : (
                  <div className="mb-4 p-3 bg-white/5 rounded-xl border border-white/5 text-center text-sm text-slate-400">
                    No resume uploaded
                  </div>
                )}

                <label className="w-full block">
                  <div className="w-full py-3 bg-white text-slate-900 font-bold rounded-xl text-center cursor-pointer hover:bg-sky-50 transition-colors flex items-center justify-center gap-2">
                    <Upload className="w-4 h-4" /> 
                    {saving ? 'Uploading...' : 'Upload New Resume'}
                  </div>
                  <input type="file" accept=".pdf,.doc,.docx" onChange={handleResumeUpload} disabled={saving} className="hidden" />
                </label>
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Professional Info */}
            <div className="bg-white rounded-[1.5rem] shadow-lg shadow-slate-100 border border-slate-100 p-8">
              <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                <Briefcase className="w-6 h-6 text-sky-500" /> Professional Details
              </h3>

              {editMode ? (
                <div className="grid md:grid-cols-2 gap-5">
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Employment Status</label>
                    <select value={form.employment_status} onChange={e => setForm({...form, employment_status: e.target.value})} className="w-full p-2 bg-sky-50 border border-sky-100 rounded-lg">
                      <option value="">Select...</option>
                      <option value="Employed">Employed</option>
                      <option value="Student">Student</option>
                      <option value="Unemployed">Unemployed</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Workplace</label>
                    <input type="text" value={form.workplace} onChange={e => setForm({...form, workplace: e.target.value})} className="w-full p-2 bg-sky-50 border border-sky-100 rounded-lg" />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Designation</label>
                    <input type="text" value={form.designation} onChange={e => setForm({...form, designation: e.target.value})} className="w-full p-2 bg-sky-50 border border-sky-100 rounded-lg" />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Industry</label>
                    <input type="text" value={form.industry} onChange={e => setForm({...form, industry: e.target.value})} className="w-full p-2 bg-sky-50 border border-sky-100 rounded-lg" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Skills (comma separated)</label>
                    <input type="text" value={form.skills} onChange={e => setForm({...form, skills: e.target.value})} className="w-full p-2 bg-sky-50 border border-sky-100 rounded-lg" />
                  </div>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-y-6 gap-x-10">
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase mb-1">Current Workplace</p>
                    <p className="text-lg font-semibold text-slate-900">{profile.professional?.workplace || 'Not specified'}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase mb-1">Designation</p>
                    <p className="text-lg font-semibold text-slate-900">{profile.professional?.designation || 'Not specified'}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase mb-1">Industry</p>
                    <p className="text-lg font-semibold text-slate-900">{profile.professional?.industry || 'Not specified'}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase mb-1">Highest Qualification</p>
                    <p className="text-lg font-semibold text-slate-900">{profile.highest_qualification || 'Not specified'}</p>
                  </div>
                  
                  {profile.professional?.skills && profile.professional.skills.length > 0 && (
                    <div className="md:col-span-2">
                      <p className="text-xs font-bold text-slate-400 uppercase mb-2">Skills</p>
                      <div className="flex flex-wrap gap-2">
                        {profile.professional.skills.map((skill, i) => (
                          <span key={i} className="px-3 py-1 bg-sky-50 text-sky-700 border border-sky-100 rounded-lg text-sm font-medium">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Achievements */}
            <div className="bg-white rounded-[1.5rem] shadow-lg shadow-slate-100 border border-slate-100 p-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <Award className="w-6 h-6 text-orange-500" /> Achievements
                </h3>
                {!addingAchievement && !editMode && (
                  <button onClick={() => setAddingAchievement(true)} className="p-2 bg-orange-50 text-orange-600 rounded-lg hover:bg-orange-100 transition-colors">
                    <Plus className="w-5 h-5" />
                  </button>
                )}
              </div>

              {addingAchievement && (
                <form onSubmit={handleAddAchievement} className="mb-6 p-4 bg-orange-50/50 rounded-xl border border-orange-100 animate-in fade-in">
                  <input
                    type="text"
                    placeholder="Achievement Title"
                    value={achievement.title}
                    onChange={e => setAchievement({...achievement, title: e.target.value})}
                    className="w-full p-2 mb-2 bg-white border border-orange-200 rounded-lg"
                  />
                  <textarea
                    placeholder="Description..."
                    value={achievement.description}
                    onChange={e => setAchievement({...achievement, description: e.target.value})}
                    className="w-full p-2 mb-3 bg-white border border-orange-200 rounded-lg resize-none"
                    rows={2}
                  />
                  <div className="flex gap-2">
                    <button type="submit" className="px-4 py-1.5 bg-orange-500 text-white rounded-lg text-sm font-bold">Save</button>
                    <button type="button" onClick={() => setAddingAchievement(false)} className="px-4 py-1.5 bg-white border border-slate-200 text-slate-600 rounded-lg text-sm">Cancel</button>
                  </div>
                </form>
              )}

              <div className="space-y-4">
                {profile.achievements && profile.achievements.length > 0 ? (
                  profile.achievements.map((ach, idx) => (
                    <div key={idx} className="flex gap-4 p-4 rounded-xl border border-slate-100 hover:border-orange-200 hover:bg-orange-50/30 transition-colors group">
                      <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center text-orange-600 font-bold shrink-0">
                        {idx + 1}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 group-hover:text-orange-700 transition-colors">{ach.title}</h4>
                        <p className="text-sm text-slate-500 mt-1">{ach.description}</p>
                        <p className="text-xs text-slate-400 mt-2">{new Date(ach.date).toLocaleDateString()}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-slate-400 italic bg-slate-50 rounded-xl">
                    No achievements added yet.
                  </div>
                )}
              </div>
            </div>

            {/* Personal Details (Expandable or just grid) */}
            <div className="bg-white rounded-[1.5rem] shadow-lg shadow-slate-100 border border-slate-100 p-8">
              <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                <User className="w-6 h-6 text-purple-500" /> Personal Details
              </h3>
              
              {editMode ? (
                <div className="grid md:grid-cols-2 gap-5">
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Nationality</label>
                    <input type="text" value={form.nationality} onChange={e => setForm({...form, nationality: e.target.value})} className="w-full p-2 bg-sky-50 border border-sky-100 rounded-lg" />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Gender</label>
                    <select value={form.gender} onChange={e => setForm({...form, gender: e.target.value})} className="w-full p-2 bg-sky-50 border border-sky-100 rounded-lg">
                      <option value="">Select...</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Date of Birth</label>
                    <input type="date" value={form.dob} onChange={e => setForm({...form, dob: e.target.value})} className="w-full p-2 bg-sky-50 border border-sky-100 rounded-lg" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Address</label>
                    <textarea value={form.address} onChange={e => setForm({...form, address: e.target.value})} className="w-full p-2 bg-sky-50 border border-sky-100 rounded-lg" rows={2} />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase mb-1">Gender</p>
                    <p className="text-sm font-semibold text-slate-800">{profile.gender || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase mb-1">Date of Birth</p>
                    <p className="text-sm font-semibold text-slate-800">{profile.dob ? new Date(profile.dob).toLocaleDateString() : 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase mb-1">Nationality</p>
                    <p className="text-sm font-semibold text-slate-800">{profile.nationality || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase mb-1">Department</p>
                    <p className="text-sm font-semibold text-slate-800">{profile.department}</p>
                  </div>
                  <div className="md:col-span-2">
                    <p className="text-xs font-bold text-slate-400 uppercase mb-1">Address</p>
                    <p className="text-sm font-semibold text-slate-800">{profile.address || 'N/A'}</p>
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}