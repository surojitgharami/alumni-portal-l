import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  Loader2, ArrowLeft, User, Mail, Phone, 
  Building2, CheckCircle, AlertCircle, Lock, 
  Copy, Check, GraduationCap, Briefcase 
} from 'lucide-react'
import AdminLayout from '../../components/AdminLayout'
import api from '../../services/api'

interface FacultyForm {
  name: string
  email: string
  department: string
  phone: string
  registration_number: string
}

export default function AddFaculty() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [tempPassword, setTempPassword] = useState('')
  const [copied, setCopied] = useState(false)
  const [createdFaculty, setCreatedFaculty] = useState<FacultyForm | null>(null)
  
  const [form, setForm] = useState<FacultyForm>({
    name: '',
    email: '',
    department: '',
    phone: '',
    registration_number: ''
  })

  const departments = [
    'Computer Science',
    'Electronics',
    'Mechanical',
    'Civil',
    'Electrical',
    'Chemical',
    'Aerospace',
    'Biomedical',
    'Information Technology',
    'Business Administration'
  ]

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
  }

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(tempPassword)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (!form.name || !form.email || !form.department || !form.phone || !form.registration_number) {
        throw new Error('All fields are required')
      }

      const response = await api.post('/api/admin/faculty/create', {
        name: form.name,
        email: form.email,
        department: form.department,
        phone: form.phone,
        registration_number: form.registration_number
      })

      setCreatedFaculty(form)
      setTempPassword(response.data.temp_password)
      setSuccess(true)
      setForm({ name: '', email: '', department: '', phone: '', registration_number: '' })

      setTimeout(() => {
        navigate('/admin/dashboard')
      }, 30000)
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || 'Failed to add faculty')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AdminLayout>
      <div className="min-h-screen bg-sky-50 font-sans p-6 md:p-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <button
              onClick={() => navigate('/admin/dashboard')}
              className="p-2 bg-white border border-sky-100 rounded-xl text-slate-500 hover:text-sky-600 hover:shadow-md transition-all"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Add Faculty Member</h1>
              <p className="text-slate-500 text-sm">Create a new teaching staff profile manually</p>
            </div>
          </div>

          {success ? (
            <div className="bg-white rounded-[2rem] p-8 md:p-10 shadow-xl shadow-emerald-100 border border-emerald-100 animate-in fade-in zoom-in duration-300">
              <div className="flex flex-col items-center text-center mb-8">
                <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-4">
                  <CheckCircle className="w-8 h-8 text-emerald-600" />
                </div>
                <h2 className="text-2xl font-bold text-emerald-900">Faculty Added Successfully!</h2>
                <p className="text-emerald-600 mt-2">The new faculty member has been registered in the system.</p>
              </div>

              <div className="bg-emerald-50/50 rounded-2xl p-6 border border-emerald-100 mb-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="flex items-center gap-3">
                    <div className="bg-white p-2 rounded-lg text-emerald-600 shadow-sm"><User size={18} /></div>
                    <div>
                      <p className="text-xs text-emerald-600 font-bold uppercase">Name</p>
                      <p className="text-slate-900 font-medium">{createdFaculty?.name}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="bg-white p-2 rounded-lg text-emerald-600 shadow-sm"><Mail size={18} /></div>
                    <div>
                      <p className="text-xs text-emerald-600 font-bold uppercase">Email</p>
                      <p className="text-slate-900 font-medium">{createdFaculty?.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="bg-white p-2 rounded-lg text-emerald-600 shadow-sm"><Building2 size={18} /></div>
                    <div>
                      <p className="text-xs text-emerald-600 font-bold uppercase">Department</p>
                      <p className="text-slate-900 font-medium">{createdFaculty?.department}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="bg-white p-2 rounded-lg text-emerald-600 shadow-sm"><GraduationCap size={18} /></div>
                    <div>
                      <p className="text-xs text-emerald-600 font-bold uppercase">Reg. Number</p>
                      <p className="text-slate-900 font-medium">{createdFaculty?.registration_number}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 mb-8 flex flex-col items-center md:items-start gap-4">
                <div className="flex items-center gap-4 w-full">
                  <div className="bg-amber-100 p-3 rounded-xl text-amber-600 hidden md:block">
                    <Lock className="w-6 h-6" />
                  </div>
                  <div className="flex-1 text-center md:text-left">
                    <h3 className="text-amber-900 font-bold mb-1">Temporary Password Generated</h3>
                    <p className="text-amber-700 text-sm">Share this securely. The user should change it upon first login.</p>
                  </div>
                </div>
                
                <div className="w-full flex items-center gap-2">
                  <div className="flex-1 bg-white px-4 py-3 rounded-xl border border-amber-200 shadow-sm">
                    <code className="text-lg font-mono font-bold text-amber-900 tracking-wider break-all">{tempPassword}</code>
                  </div>
                  <button
                    onClick={copyToClipboard}
                    className="p-3 bg-amber-100 text-amber-700 rounded-xl hover:bg-amber-200 transition-colors shadow-sm"
                    title="Copy Password"
                  >
                    {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div className="text-center">
                <p className="text-sm text-slate-400 animate-pulse">Redirecting to dashboard in 30 seconds...</p>
                <button 
                  onClick={() => navigate('/admin/dashboard')}
                  className="mt-4 text-sky-600 font-medium hover:underline text-sm"
                >
                  Return to Dashboard Now
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-[2rem] shadow-xl shadow-sky-100/50 border border-sky-100 overflow-hidden">
              <form onSubmit={handleSubmit} className="divide-y divide-sky-100">
                {error && (
                  <div className="p-6 bg-red-50 border-b border-red-100 flex items-center gap-3 text-red-700">
                    <AlertCircle className="w-5 h-5 flex-shrink-0" />
                    <p className="text-sm font-medium">{error}</p>
                  </div>
                )}

                {/* Section 1: Professional Details */}
                <div className="p-8">
                  <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-sky-500" />
                    Professional Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="md:col-span-2">
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Full Name <span className="text-red-500">*</span></label>
                      <div className="relative">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <input
                          type="text"
                          name="name"
                          value={form.name}
                          onChange={handleChange}
                          placeholder="Dr. John Smith"
                          className="w-full pl-12 pr-4 py-3 bg-sky-50 border border-sky-100 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all outline-none"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Registration ID <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        name="registration_number"
                        value={form.registration_number}
                        onChange={handleChange}
                        placeholder="FAC-202X-001"
                        className="w-full px-4 py-3 bg-sky-50 border border-sky-100 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all outline-none"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Department <span className="text-red-500">*</span></label>
                      <div className="relative">
                        <select
                          name="department"
                          value={form.department}
                          onChange={handleChange}
                          className="w-full px-4 py-3 bg-sky-50 border border-sky-100 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all outline-none appearance-none"
                          required
                        >
                          <option value="">Select Department</option>
                          {departments.map(dept => (
                            <option key={dept} value={dept}>{dept}</option>
                          ))}
                        </select>
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Section 2: Contact Details */}
                <div className="p-8">
                  <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                    <Mail className="w-5 h-5 text-sky-500" />
                    Contact & Login Details
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Email Address <span className="text-red-500">*</span></label>
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <input
                          type="email"
                          name="email"
                          value={form.email}
                          onChange={handleChange}
                          placeholder="john.doe@college.edu"
                          className="w-full pl-12 pr-4 py-3 bg-sky-50 border border-sky-100 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all outline-none"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Phone Number <span className="text-red-500">*</span></label>
                      <div className="relative">
                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <input
                          type="tel"
                          name="phone"
                          value={form.phone}
                          onChange={handleChange}
                          placeholder="+91 98765 43210"
                          className="w-full pl-12 pr-4 py-3 bg-sky-50 border border-sky-100 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all outline-none"
                          required
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer Action */}
                <div className="p-8 bg-sky-50/30 flex items-center justify-end gap-4">
                  <button
                    type="button"
                    onClick={() => navigate('/admin/dashboard')}
                    className="px-6 py-3 font-semibold text-slate-600 hover:text-slate-800 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-8 py-3 bg-sky-500 hover:bg-sky-600 text-white font-bold rounded-xl shadow-lg shadow-sky-200 hover:shadow-sky-300 transition-all transform hover:-translate-y-0.5 flex items-center gap-2"
                  >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Create Faculty Account'}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}