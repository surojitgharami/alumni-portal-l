import { useState, useEffect } from 'react'
import AdminLayout from '../../components/AdminLayout'
import Card from '../../components/Card'
import api from '../../services/api'
import { 
  Loader2, 
  Plus, 
  Trash2, 
  Image as ImageIcon, 
  Clock, 
  MoreHorizontal 
} from 'lucide-react'

interface GalleryItem {
  _id: string
  title: string
  image_url: string
  description: string
  created_at: string
}

export default function Gallery() {
  const [items, setItems] = useState<GalleryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [form, setForm] = useState({ title: '', image_url: '', description: '' })

  useEffect(() => {
    fetchGallery()
  }, [])

  const fetchGallery = async () => {
    try {
      const res = await api.get('/api/admin/gallery')
      setItems(res.data)
    } catch (error) {
      console.error('Failed to fetch gallery:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.image_url) {
      alert('Please enter an image URL')
      return
    }

    setUploading(true)
    try {
      await api.post('/api/admin/gallery', form)
      setForm({ title: '', image_url: '', description: '' })
      fetchGallery()
    } catch (error) {
      console.error('Failed to upload:', error)
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this image?')) return
    try {
      await api.delete(`/api/admin/gallery/${id}`)
      setItems(items.filter(i => i._id !== id))
    } catch (error) {
      console.error('Failed to delete:', error)
    }
  }

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-screen">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      </AdminLayout>
    )
  }

  // Shared input styles
  const inputClassName = "w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto px-6 py-8">
        <Card>
          <div className="flex items-center gap-3 mb-8">
            <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
              <ImageIcon className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">Gallery Management</h3>
              <p className="text-sm text-gray-500">Manage your campus photos and highlights</p>
            </div>
          </div>

          <form onSubmit={handleUpload} className="mb-10 bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
            <h4 className="text-sm font-bold text-gray-700 uppercase tracking-wider mb-4">Add New Photo</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <input
                type="text"
                placeholder="Image Title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className={inputClassName}
                required
              />
              <input
                type="text"
                placeholder="Image URL (https://...)"
                value={form.image_url}
                onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                className={inputClassName}
                required
              />
            </div>
            <textarea
              placeholder="Description (Optional)"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={`${inputClassName} min-h-[80px] mb-4 resize-none`}
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={uploading}
                className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-sm shadow-blue-200"
              >
                {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                {uploading ? 'Uploading...' : 'Add to Gallery'}
              </button>
            </div>
          </form>

          {/* Redesigned Gallery Grid Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {items.map((item) => (
              <div key={item._id} className="group bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden relative">
                
                {/* Image Area */}
                <div className="relative h-48 overflow-hidden bg-gray-100">
                  <img 
                    src={item.image_url} 
                    alt={item.title} 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x300?text=Image+Error'
                    }}
                  />
                  {/* Gradient Overlay on Hover */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  
                  {/* Floating Delete Button */}
                  <button
                    onClick={() => handleDelete(item._id)}
                    className="absolute top-3 right-3 p-2 bg-white/90 text-red-600 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300 hover:bg-red-50"
                    title="Delete Image"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Content Area */}
                <div className="p-4 flex-1 flex flex-col">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-bold text-gray-800 line-clamp-1 group-hover:text-blue-600 transition-colors">
                      {item.title}
                    </h4>
                  </div>
                  
                  <p className="text-sm text-gray-500 mb-4 line-clamp-2 leading-relaxed flex-1">
                    {item.description || "No description provided."}
                  </p>
                  
                  <div className="flex items-center justify-between pt-3 border-t border-gray-50 text-xs text-gray-400">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3 h-3" />
                      <span>{item.created_at ? new Date(item.created_at).toLocaleDateString() : 'Just now'}</span>
                    </div>
                    <MoreHorizontal className="w-4 h-4 cursor-pointer hover:text-gray-600" />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {items.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50 mt-4">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-4 shadow-sm">
                <ImageIcon className="w-8 h-8 text-gray-300" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Gallery is empty</h3>
              <p className="text-gray-500 mt-1">Add your first photo to get started</p>
            </div>
          )}
        </Card>
      </div>
    </AdminLayout>
  )
}