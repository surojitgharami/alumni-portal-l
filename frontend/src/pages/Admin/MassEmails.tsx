import { useState } from 'react'
import AdminLayout from '../../components/AdminLayout'
import api from '../../services/api'
import { 
  Loader2, 
  Send, 
  Mail, 
  Users, 
  Type, 
  FileText, 
  Info, 
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react'

export default function MassEmails() {
  const [loading, setLoading] = useState(false)
  const [sentCount, setSentCount] = useState<number | null>(null)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ 
    subject: '', 
    content: '', 
    recipient_group: 'all' 
  })

  // Shared styles
  const inputClassName = "w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none placeholder:text-slate-400"
  const labelClassName = "block text-sm font-semibold text-slate-700 mb-1.5"

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSentCount(null)

    if (!window.confirm(`Are you sure you want to send this email to ALL ${form.recipient_group} recipients? This action cannot be undone.`)) {
      return
    }

    setLoading(true)
    try {
      const res = await api.post('/api/admin/send-mass-email', form)
      setSentCount(res.data.sent_count)
      setForm({ subject: '', content: '', recipient_group: 'all' })
      // Scroll to top to show success message
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to send emails. Please try again.')
      console.error('Failed to send emails:', err)
    } finally {
      setLoading(false)
    }
  }

  const insertVariable = (variable: string) => {
    setForm(prev => ({
      ...prev,
      content: prev.content + variable
    }))
  }

  return (
    <AdminLayout>
      <div className="max-w-5xl mx-auto px-6 py-8">
        
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <div className="p-3 bg-blue-600 rounded-xl shadow-lg shadow-blue-200 text-white">
            <Mail className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Mass Email Campaigns</h1>
            <p className="text-slate-500 text-sm mt-0.5">Send updates and announcements to alumni groups</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Form Column */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Success Message */}
            {sentCount !== null && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-green-900">Campaign Sent Successfully</h3>
                  <p className="text-green-700 text-sm mt-1">
                    Your email has been queued and sent to <strong>{sentCount}</strong> recipients.
                  </p>
                </div>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-red-900">Delivery Failed</h3>
                  <p className="text-red-700 text-sm mt-1">{error}</p>
                </div>
              </div>
            )}

            <form onSubmit={handleSend} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="p-6 md:p-8 space-y-6">
                
                {/* Section: Audience */}
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <Users className="w-4 h-4 text-blue-600" />
                    <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Target Audience</h2>
                  </div>
                  
                  <div>
                    <label className={labelClassName}>Recipient Group</label>
                    <div className="relative">
                      <select
                        value={form.recipient_group}
                        onChange={(e) => setForm({ ...form, recipient_group: e.target.value })}
                        className={`${inputClassName} appearance-none cursor-pointer`}
                      >
                        <option value="all">All Alumni</option>
                        <option value="active">Active Members (Profile Updated)</option>
                        <option value="unpaid">Unpaid Members</option>
                        <option value="graduated_2024">Class of 2024</option>
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                        <Users className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                </div>

                <hr className="border-slate-100" />

                {/* Section: Content */}
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <FileText className="w-4 h-4 text-blue-600" />
                    <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Message Details</h2>
                  </div>

                  <div className="space-y-5">
                    <div>
                      <label className={labelClassName}>Subject Line</label>
                      <div className="relative">
                        <input
                          type="text"
                          value={form.subject}
                          onChange={(e) => setForm({ ...form, subject: e.target.value })}
                          className={inputClassName}
                          placeholder="e.g., Annual Alumni Meet 2024 Invitation"
                          required
                        />
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                          <Type className="w-4 h-4" />
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-1.5">
                        <label className={labelClassName}>Email Content</label>
                        <span className="text-xs text-slate-400">HTML Supported</span>
                      </div>
                      <textarea
                        value={form.content}
                        onChange={(e) => setForm({ ...form, content: e.target.value })}
                        className={`${inputClassName} font-mono text-sm`}
                        rows={12}
                        placeholder="Write your message here..."
                        required
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="bg-slate-50 p-6 border-t border-slate-100 flex items-center justify-between">
                <p className="text-xs text-slate-500">
                  <Info className="w-3 h-3 inline mr-1" />
                  Emails are sent via the configured SMTP server.
                </p>
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-blue-600 text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg shadow-blue-200 transition-all"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Send Broadcast
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Sidebar: Help & Info */}
          <div className="space-y-6">
            
            {/* Variables Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
              <div className="flex items-center gap-2 mb-4 text-amber-600">
                <Info className="w-5 h-5" />
                <h3 className="font-bold text-slate-900">Dynamic Variables</h3>
              </div>
              
              <p className="text-sm text-slate-600 mb-4 leading-relaxed">
                Personalize your emails by clicking to insert these placeholders. They will be replaced with actual user data.
              </p>

              <div className="flex flex-wrap gap-2">
                {[
                  { label: 'Name', code: '{name}' },
                  { label: 'Email', code: '{email}' },
                  { label: 'Department', code: '{department}' },
                  { label: 'Reg. No', code: '{registration_number}' },
                  { label: 'Year', code: '{passout_year}' }
                ].map((variable) => (
                  <button
                    key={variable.code}
                    type="button"
                    onClick={() => insertVariable(variable.code)}
                    className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 text-xs font-mono font-medium rounded-lg border border-amber-200 transition-colors"
                    title="Click to insert"
                  >
                    {variable.code}
                  </button>
                ))}
              </div>
            </div>

            {/* Tips Card */}
            <div className="bg-slate-50 rounded-2xl border border-slate-200 p-6">
              <h3 className="font-bold text-slate-800 mb-3 text-sm">Best Practices</h3>
              <ul className="space-y-3 text-sm text-slate-600">
                <li className="flex gap-2">
                  <span className="text-blue-500">•</span>
                  Keep subject lines concise and clear.
                </li>
                <li className="flex gap-2">
                  <span className="text-blue-500">•</span>
                  Test your email layout on mobile devices.
                </li>
                <li className="flex gap-2">
                  <span className="text-blue-500">•</span>
                  Avoid using too many images to prevent spam filters.
                </li>
              </ul>
            </div>

          </div>
        </div>
      </div>
    </AdminLayout>
  )
}