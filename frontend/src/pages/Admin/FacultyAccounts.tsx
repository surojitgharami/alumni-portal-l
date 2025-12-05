import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import AdminLayout from '../../components/AdminLayout'
import Card from '../../components/Card'
import api from '../../services/api'
import { Loader2, Trash2, Edit2, Search } from 'lucide-react'

interface Faculty {
  id: string;
  name: string;
  email: string;
  phone?: string;
  department?: string;
  is_blocked?: boolean; // backend has this
}

export default function FacultyAccounts() {
  const navigate = useNavigate()
  const [faculty, setFaculty] = useState<Faculty[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetchFaculty()
  }, [])

  const fetchFaculty = async () => {
    try {
      const res = await api.get('/api/admin/faculty')
      setFaculty(res.data)
    } catch (err) {
      console.error('Failed to load faculty', err)
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (id: string) => {
    navigate(`/admin/faculty/edit/${id}`)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this faculty account?')) return
    try {
      await api.delete(`/api/admin/faculty/${id}`)
      setFaculty(faculty.filter((f) => f.id !== id))
    } catch (error) {
      console.error('Failed to delete faculty:', error)
    }
  }

  const filtered = faculty.filter((f) =>
    f.name.toLowerCase().includes(search.toLowerCase()) ||
    f.email.toLowerCase().includes(search.toLowerCase()) ||
    (f.department && f.department.toLowerCase().includes(search.toLowerCase()))
  )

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
          {/* Header & Search */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-4">Manage Faculty Accounts</h3>
            <div className="relative">
              <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name, email, or department..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Name</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Email</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Department</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Phone</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filtered.map((f) => {
                  const status = f.is_blocked ? "Blocked" : "Active"
                  const statusColor = f.is_blocked
                    ? "bg-red-100 text-red-800"
                    : "bg-green-100 text-green-800"

                  return (
                    <tr key={f.id} className="border-b border-gray-200 hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm text-gray-900">{f.name}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{f.email}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{f.department || '-'}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{f.phone || '-'}</td>

                      {/* Status */}
                      <td className="px-6 py-4 text-sm">
                        <span className={`px-2 py-1 rounded text-xs font-semibold ${statusColor}`}>
                          {status}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 text-sm flex gap-2">
                        <button
                          onClick={() => handleEdit(f.id)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                          title="Edit faculty"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleDelete(f.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded"
                          title="Delete faculty"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>

            {filtered.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                No faculty accounts found matching your search.
              </div>
            )}
          </div>
        </Card>
      </div>
    </AdminLayout>
  )
}
