import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { 
  Loader2, 
  ArrowLeft, 
  GraduationCap, 
  User, 
  Save, 
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react'
import AdminLayout from '../../components/AdminLayout'
import api from '../../services/api'

interface AlumniForm {
  name: string
  email: string
  registration_number: string
  passout_year: string
  department: string
  phone: string
  role: string
}

export default function EditAlumni() {
  const navigate = useNavigate()
  const { userId } = useParams<{ userId: string }>()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [tempPassword, setTempPassword] = useState<string>('')
  const [form, setForm] = useState<AlumniForm>({
    name: '',
    email: '',
    registration_number: '',
    passout_year: new Date().getFullYear().toString(),
    department: '',
    phone: '',
    role: 'alumni'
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

  const currentYear = new Date().getFullYear()
  const years = Array.from({ length: 31 }, (_, i) => {
    if (i === 0) return (currentYear + 1).toString()
    return (currentYear - i + 1).toString()
  }).sort((a, b) => parseInt(b) - parseInt(a))

  useEffect(() => {
    const loadAlumni = async () => {
      try {
        const response = await api.get(`/api/admin/users`)
        const users = response.data
        const user = users.find((u: any) => u.id === userId)
        if (user) {
          setForm({
            name: user.name,
            email: user.email,
            registration_number: user.registration_number,
            passout_year: user.passout_year.toString(),
            department: user.department,
            phone: user.phone || '',
            role: user.role
          })
        } else {
          setError('Alumni not found')
        }
      } catch (err: any) {
        setError(err.response?.data?.detail || 'Failed to load alumni details')
      } finally {
        setLoading(false)
      }
    }
    loadAlumni()
  }, [userId])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSaving(true)

    try {
      if (!form.name || !form.email || !form.registration_number || !form.passout_year || !form.department) {
        throw new Error('Name, email, registration number, passout year, and department are required')
      }

      const payload = {
        name: form.name,
        email: form.email,
        registration_number: form.registration_number,
        passout_year: parseInt(form.passout_year),
        department: form.department,
        phone: form.phone || '',
        role: form.role
      }

      const response = await api.put(`/api/admin/users/${userId}`, payload)

      if (response.data?.temporary_password) {
        setTempPassword(response.data.temporary_password)
      }
      setSuccess(true)

      // Optional: Redirect automatically after a delay
      // setTimeout(() => navigate('/admin/alumni'), 5000)
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || 'Failed to update alumni')
    } finally {
      setSaving(false)
    }
  }

  // Shared Input Styles to match the screenshot (Light gray bg, subtle border)
  const inputClassName = "w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-gray-700 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none placeholder:text-gray-400"
  const labelClassName = "block text-sm font-semibold text-slate-700 mb-1.5"

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex justify-center items-center h-[calc(100vh-100px)]">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      </AdminLayout>
    )
  }

  return (
    <AdminLayout>
      <div className="max-w-5xl mx-auto px-6 py-8">
        
        {/* Header Section */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate('/admin/alumni')}
            className="p-2 bg-white border border-gray-200 rounded-full hover:bg-gray-50 text-gray-600 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Edit Alumni Member</h1>
            <p className="text-slate-500 text-sm mt-0.5">Update profile information manually</p>
          </div>
        </div>

        {/* Main Content Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          
          {success && tempPassword ? (
             /* Success View */
            <div className="p-12 text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-8 h-8 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-2">Updated Successfully!</h2>
              <p className="text-slate-500 mb-8 max-w-md mx-auto">The alumni profile has been updated. Please share the credentials below with the user.</p>
              
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 max-w-lg mx-auto mb-8 text-left">
                <p className="text-xs font-bold text-amber-800 uppercase tracking-wider mb-2">🔐 New Temporary Password</p>
                <div className="bg-white p-4 rounded-lg border border-amber-100 font-mono text-lg text-slate-800 tracking-wide break-all shadow-sm">
                  {tempPassword}
                </div>
                <p className="text-sm text-amber-700 mt-3 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  Old password has been invalidated. User must login with this new password.
                </p>
              </div>

              <button
                onClick={() => navigate('/admin/alumni')}
                className="bg-slate-900 text-white px-8 py-3 rounded-xl font-medium hover:bg-slate-800 transition-colors"
              >
                Return to Alumni List
              </button>
            </div>
          ) : (
            /* Edit Form View */
            <form onSubmit={handleSubmit} className="p-8 md:p-10">
              
              {error && (
                <div className="mb-8 bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3 text-red-800">
                  <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-sm">Error Updating Profile</h4>
                    <p className="text-sm opacity-90">{error}</p>
                  </div>
                </div>
              )}

              {/* Section 1: Academic Information */}
              <div className="mb-10">
                <div className="flex items-center gap-2 mb-6 border-b border-slate-100 pb-4">
                  <GraduationCap className="w-6 h-6 text-cyan-600" />
                  <h2 className="text-lg font-bold text-slate-800">Academic Information</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                  {/* Full Name - Full Width */}
                  <div className="col-span-1 md:col-span-2">
                    <label className={labelClassName}>Full Name <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="e.g. Rahul Sharma"
                      className={inputClassName}
                      required
                    />
                  </div>

                  <div>
                    <label className={labelClassName}>Email Address <span className="text-red-500">*</span></label>
                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="rahul@example.com"
                      className={inputClassName}
                      required
                    />
                  </div>

                  <div>
                    <label className={labelClassName}>Registration No. <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      name="registration_number"
                      value={form.registration_number}
                      onChange={handleChange}
                      placeholder="REG-202X-XXX"
                      className={inputClassName}
                      required
                    />
                  </div>

                  <div>
                    <label className={labelClassName}>Department <span className="text-red-500">*</span></label>
                    <div className="relative">
                      <select
                        name="department"
                        value={form.department}
                        onChange={handleChange}
                        className={`${inputClassName} appearance-none cursor-pointer`}
                        required
                      >
                        <option value="">Select Department</option>
                        {departments.map(dept => (
                          <option key={dept} value={dept}>{dept}</option>
                        ))}
                      </select>
                      {/* Custom dropdown arrow if needed, usually browser default is fine with custom styling */}
                    </div>
                  </div>

                  <div>
                    <label className={labelClassName}>Passout Year <span className="text-red-500">*</span></label>
                    <select
                      name="passout_year"
                      value={form.passout_year}
                      onChange={handleChange}
                      className={`${inputClassName} appearance-none cursor-pointer`}
                      required
                    >
                      {years.map(year => (
                        <option key={year} value={year}>{year}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Section 2: Personal Details */}
              <div className="mb-10">
                <div className="flex items-center gap-2 mb-6 border-b border-slate-100 pb-4">
                  <User className="w-5 h-5 text-cyan-600" />
                  <h2 className="text-lg font-bold text-slate-800">Personal Details</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                  <div>
                    <label className={labelClassName}>Phone Number</label>
                    <input
                      type="tel"
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="+91 98765 43210"
                      className={inputClassName}
                    />
                  </div>
                  
                  {/* Visual placeholder to match screenshot grid balance, even if logic not added yet */}
                  <div className="opacity-50 pointer-events-none grayscale">
                     <label className={labelClassName}>Location (Read-only)</label>
                     <input disabled type="text" placeholder="City, Country" className={inputClassName} />
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-4 pt-6 border-t border-slate-100">
                 <button
                  type="button"
                  onClick={() => navigate('/admin/alumni')}
                  className="px-8 py-3 rounded-xl font-semibold text-slate-600 hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-blue-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg shadow-blue-200 transition-all"
                >
                  {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                  {saving ? 'Saving Changes...' : 'Save Changes'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}