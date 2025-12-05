import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../App'
import api from '../../services/api'
import AdminLayout from '../../components/AdminLayout'
import Card from '../../components/Card'
import { Upload, FileText, Loader2, AlertCircle, CheckCircle, ChevronLeft, Download, X } from 'lucide-react'
import Papa from 'papaparse'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type PapaParseResult = any

interface PreviewRow {
  registration_number: string
  name: string
  department: string
  passout_year: number | string
}

function StudentDataUpload() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<PreviewRow[]>([])
  const [loading, setLoading] = useState(false)
  const [overwrite, setOverwrite] = useState(true)
  const [status, setStatus] = useState<{
    type: 'idle' | 'validating' | 'uploading' | 'success' | 'error'
    message: string
    details?: any
  }>({ type: 'idle', message: '' })

  const handleFileSelect = async (selectedFile: File | null) => {
    if (!selectedFile) return

    setFile(selectedFile)
    setStatus({ type: 'validating', message: 'Validating file structure...' })
    setPreview([])

    try {
      const allowed = ['.csv', '.json', '.svs']
      const ext = '.' + selectedFile.name.split('.').pop()?.toLowerCase()
      
      if (!allowed.includes(ext)) {
        setStatus({
          type: 'error',
          message: `Invalid file type. Allowed: ${allowed.join(', ')}`
        })
        setFile(null)
        return
      }

      let rows: any[] = []

      if (ext === '.csv' || ext === '.svs') {
        await new Promise<void>((resolve, reject) => {
          Papa.parse(selectedFile, {
            complete: (results: PapaParseResult) => {
              rows = results.data.slice(0, 10).filter((row: any) => 
                row && (row.registration_number || row.name)
              )
              resolve()
            },
            error: reject,
            header: true
          })
        })
      } else if (ext === '.json') {
        const text = await selectedFile.text()
        rows = JSON.parse(text).slice(0, 10)
      }

      const required = ['registration_number', 'name', 'department', 'passout_year']
      if (rows.length > 0) {
        const missing = required.filter(col => !(col in rows[0]))
        if (missing.length > 0) {
          setStatus({
            type: 'error',
            message: `Missing required columns: ${missing.join(', ')}`
          })
          setFile(null)
          return
        }
      }

      setPreview(rows)
      setStatus({
        type: 'idle',
        message: `File validated successfully`
      })
    } catch (error) {
      setStatus({
        type: 'error',
        message: `Error reading file: ${error instanceof Error ? error.message : 'Unknown error'}`
      })
      setFile(null)
    }
  }

  const handleUpload = async () => {
    if (!file) return

    setLoading(true)
    setStatus({ type: 'uploading', message: 'Uploading file...' })

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('overwrite', String(overwrite))

      const response = await api.post('/api/admin/uploadstudentdata', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })

      if (response.data.status === 'success') {
        setStatus({
          type: 'success',
          message: `Success! ${response.data.records_imported} records imported`,
          details: response.data
        })
        setFile(null)
        setPreview([])
        if (fileInputRef.current) fileInputRef.current.value = ''
      } else {
        setStatus({
          type: 'error',
          message: 'Upload failed',
          details: response.data
        })
      }
    } catch (error) {
      setStatus({
        type: 'error',
        message: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`
      })
    } finally {
      setLoading(false)
    }
  }

  if (!user || user.role !== 'admin') {
    navigate('/admin/login')
    return null
  }

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto px-6 py-8">
        <Card>
          {/* Header Section */}
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3">
               <button
                onClick={() => navigate('/admin/dashboard')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-600"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Import Student Data</h3>
                <p className="text-sm text-gray-500">Bulk upload student records via CSV or JSON</p>
              </div>
            </div>
          </div>

          {/* Status Messages - Styled like Notices */}
          {status.type !== 'idle' && status.message && (
             <div className={`mb-6 p-4 border rounded-lg flex items-start gap-3 ${
                status.type === 'success' ? 'bg-green-50 border-green-200' :
                status.type === 'error' ? 'bg-red-50 border-red-200' :
                'bg-blue-50 border-blue-200'
             }`}>
              {status.type === 'success' ? (
                <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
              ) : status.type === 'error' ? (
                <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
              ) : (
                <Loader2 className="w-5 h-5 text-blue-600 animate-spin mt-0.5" />
              )}
              
              <div>
                <h4 className={`font-medium ${
                  status.type === 'success' ? 'text-green-900' :
                  status.type === 'error' ? 'text-red-900' : 'text-blue-900'
                }`}>
                  {status.message}
                </h4>
                {status.details?.errors && (
                  <div className="mt-2 text-sm text-gray-600 space-y-1">
                    {status.details.errors.slice(0, 3).map((err: string, idx: number) => (
                      <p key={idx}>• {err}</p>
                    ))}
                    {status.details.errors.length > 3 && (
                      <p>• +{status.details.errors.length - 3} more errors</p>
                    )}
                  </div>
                )}
              </div>
             </div>
          )}

          {/* Main Upload Form */}
          <div className="space-y-6">
            {/* File Drop Zone */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Dataset File</label>
              <div 
                onClick={() => fileInputRef.current?.click()}
                className={`
                  relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all
                  ${file 
                    ? 'border-primary/50 bg-primary/5' 
                    : 'border-gray-300 hover:border-primary hover:bg-gray-50'
                  }
                `}
              >
                <div className="flex flex-col items-center justify-center gap-3">
                  <div className={`p-3 rounded-full ${file ? 'bg-white text-primary shadow-sm' : 'bg-gray-100 text-gray-400'}`}>
                    {file ? <FileText className="w-8 h-8" /> : <Upload className="w-8 h-8" />}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">
                      {file ? file.name : 'Click to upload or drag and drop'}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      {file 
                        ? `${(file.size / 1024).toFixed(2)} KB` 
                        : 'CSV, XLSX, or JSON files supported'
                      }
                    </p>
                  </div>
                </div>
                {file && (
                  <button 
                    onClick={(e) => { e.stopPropagation(); setFile(null); setPreview([]); }}
                    className="absolute top-4 right-4 p-1 hover:bg-white rounded-full hover:shadow-sm text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept=".csv,.xlsx,.xls,.svs,.json"
                onChange={(e) => handleFileSelect(e.target.files?.[0] || null)}
              />
            </div>

            {/* Preview Section */}
            {preview.length > 0 && (
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <div className="bg-gray-50 px-4 py-3 border-b border-gray-200 flex justify-between items-center">
                  <h4 className="font-medium text-gray-700 text-sm flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    Data Preview
                  </h4>
                  <span className="text-xs text-gray-500">First 10 rows</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-white text-gray-500">
                      <tr>
                        <th className="px-4 py-3 font-medium">Registration</th>
                        <th className="px-4 py-3 font-medium">Name</th>
                        <th className="px-4 py-3 font-medium">Department</th>
                        <th className="px-4 py-3 font-medium">Year</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {preview.map((row, idx) => (
                        <tr key={idx} className="hover:bg-gray-50/50">
                          <td className="px-4 py-2 text-gray-900 font-medium">{row.registration_number}</td>
                          <td className="px-4 py-2 text-gray-600">{row.name}</td>
                          <td className="px-4 py-2 text-gray-600">{row.department}</td>
                          <td className="px-4 py-2 text-gray-600">{row.passout_year}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Options & Actions */}
            <div className="bg-gray-50 rounded-lg p-4 border border-gray-200 space-y-4">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={overwrite}
                  onChange={(e) => setOverwrite(e.target.checked)}
                  disabled={loading}
                  className="mt-1 w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
                />
                <div>
                  <span className="text-sm font-medium text-gray-900">Overwrite existing records</span>
                  <p className="text-xs text-gray-500 mt-0.5">
                    If unchecked, duplicate registration numbers will be skipped.
                  </p>
                </div>
              </label>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={handleUpload}
                  disabled={!file || loading || status.type === 'error'}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                  {loading ? 'Processing...' : 'Start Import'}
                </button>
                <button
                  onClick={() => navigate('/admin/dashboard')}
                  className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors shadow-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </AdminLayout>
  )
}

export default StudentDataUpload