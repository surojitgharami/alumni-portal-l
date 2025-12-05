import { useState, useEffect } from 'react'
import { useAuth } from '../../App'
import AdminLayout from '../../components/AdminLayout'
import Card from '../../components/Card'
import { Loader2, Plus, Trash2, Eye, Upload, FileText, X } from 'lucide-react'

interface Notice {
  id: string
  title: string
  file_url: string
  created_at: string
}

export default function AdminNotices() {
  const { token } = useAuth()
  const [notices, setNotices] = useState<Notice[]>([])
  const [loading, setLoading] = useState(true)
  
  // UI States matching the reference
  const [showForm, setShowForm] = useState(false)
  
  // Form States
  const [title, setTitle] = useState('')
  const [file, setFile] = useState<File | null>(null)

  useEffect(() => {
    fetchNotices()
  }, [])

  const fetchNotices = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/admin/notices`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await res.json()
      setNotices(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('Error fetching notices:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file || !title) return

    const form = new FormData()
    form.append('title', title)
    form.append('file', file)

    try {
      await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/admin/notices`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: form
      })
      
      // Reset and refresh
      setFile(null)
      setTitle('')
      setShowForm(false)
      fetchNotices()
    } catch (error) {
      console.error('Upload error:', error)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this notice?')) return
    try {
      // Assuming your API endpoint follows REST patterns, adjust if specific URL needed
      await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/admin/notices/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      })
      setNotices(notices.filter(n => n.id !== id))
    } catch (error) {
      console.error('Failed to delete notice:', error)
    }
  }

  const handleView = (url: string) => {
    window.open(url, '_blank')
  }

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-full">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </AdminLayout>
    )
  }

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto px-6 py-8">
        <Card>
          {/* Header Section */}
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold">Department Notices</h3>
            <button
              onClick={() => setShowForm(!showForm)}
              className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
            >
              <Plus className="w-4 h-4" />
              New Notice
            </button>
          </div>

          {/* Upload Form Section */}
          {showForm && (
            <form onSubmit={handleUpload} className="mb-6 p-4 bg-gray-50 rounded-lg space-y-4 border border-gray-200">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Notice Title</label>
                <input
                  type="text"
                  placeholder="Enter notice title..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Attachment (PDF/Image)</label>
                <div className="flex items-center gap-2">
                  <label className="flex-1 cursor-pointer">
                    <div className="w-full px-3 py-2 border border-gray-300 border-dashed rounded-lg bg-white hover:bg-gray-50 flex items-center gap-2 text-gray-500">
                      <Upload className="w-4 h-4" />
                      <span className="text-sm truncate">
                        {file ? file.name : "Choose file to upload..."}
                      </span>
                    </div>
                    <input
                      type="file"
                      onChange={(e) => setFile(e.target.files?.[0] || null)}
                      accept=".pdf,.jpg,.png,.jpeg"
                      className="hidden"
                      required
                    />
                  </label>
                  {file && (
                    <button
                      type="button"
                      onClick={() => setFile(null)}
                      className="p-2 text-gray-500 hover:text-red-500"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors shadow-sm">
                  Upload Notice
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false)
                    setFile(null)
                    setTitle('')
                  }}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors shadow-sm"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* List Section */}
          <div className="space-y-3">
            {notices.map((notice) => (
              <div key={notice.id} className="p-4 bg-white border border-gray-100 rounded-lg hover:shadow-sm transition-shadow">
                <div className="flex justify-between items-center">
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">{notice.title}</h4>
                      <p className="text-xs text-gray-500 mt-1">
                        Posted on {new Date(notice.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleView(notice.file_url)} // Assuming backend returns file_url
                      className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="View Notice"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(notice.id)}
                      className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete Notice"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {notices.length === 0 && (
              <div className="text-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-200">
                <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 font-medium">No notices posted yet</p>
                <p className="text-sm text-gray-400">Click "New Notice" to upload a document</p>
              </div>
            )}
          </div>
        </Card>
      </div>
    </AdminLayout>
  )
}