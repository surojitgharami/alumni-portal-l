import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../App'
import api from '../../services/api'
import Badge from '../../components/Badge'
import AdminSidebar from '../../components/AdminSidebar'
import { 
  Users, CreditCard, Calendar, Briefcase, 
  Check, Loader2, RefreshCw,
  TrendingUp, Menu, DollarSign, Activity, X
} from 'lucide-react'

interface DashboardStats {
  total_users: number
  students: number
  alumni: number
  active_members: number
  pending_events: number
  pending_jobs: number
  total_payments: number
  total_revenue: number
}

interface PendingEvent {
  id: string
  title: string
  department: string
  event_date: string
  is_paid: boolean
  fee_amount: number
}

interface PendingJob {
  id: string
  title: string
  company: string
  location: string
  job_type: string
}

function AdminDashboard() {
  const navigate = useNavigate()
  const { logout } = useAuth()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [pendingEvents, setPendingEvents] = useState<PendingEvent[]>([])
  const [pendingJobs, setPendingJobs] = useState<PendingJob[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [dashboardRes, eventsRes, jobsRes] = await Promise.all([
        api.get('/api/admin/dashboard'),
        api.get('/api/admin/pending-events'),
        api.get('/api/admin/pending-jobs')
      ])
      setStats(dashboardRes.data.stats)
      setPendingEvents(eventsRes.data)
      setPendingJobs(jobsRes.data)
    } catch (error) {
      console.error('Failed to fetch admin data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleApproveEvent = async (eventId: string) => {
    setActionLoading(`event-${eventId}`)
    try {
      await api.patch(`/api/admin/events/${eventId}/approve`)
      setPendingEvents(events => events.filter(e => e.id !== eventId))
      if (stats) {
        setStats({ ...stats, pending_events: stats.pending_events - 1 })
      }
    } catch (error) {
      console.error('Failed to approve event:', error)
    } finally {
      setActionLoading(null)
    }
  }

  const handleApproveJob = async (jobId: string) => {
    setActionLoading(`job-${jobId}`)
    try {
      await api.patch(`/api/admin/jobs/${jobId}/approve`)
      setPendingJobs(jobs => jobs.filter(j => j.id !== jobId))
      if (stats) {
        setStats({ ...stats, pending_jobs: stats.pending_jobs - 1 })
      }
    } catch (error) {
      console.error('Failed to approve job:', error)
    } finally {
      setActionLoading(null)
    }
  }

  const handleUpgradeStudents = async () => {
    setActionLoading('upgrade')
    try {
      const response = await api.post('/api/admin/cron/upgrade-students')
      alert(response.data.message)
      fetchData()
    } catch (error) {
      console.error('Failed to upgrade students:', error)
    } finally {
      setActionLoading(null)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-sky-50">
        <Loader2 className="w-10 h-10 animate-spin text-sky-500" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-sky-50 flex font-sans text-slate-900">
      {/* Admin Sidebar */}
      <AdminSidebar
        isOpen={sidebarOpen}
        isCollapsed={sidebarCollapsed}
        onClose={() => setSidebarOpen(false)}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        onLogout={handleLogout}
      />

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        
        {/* Mobile Header */}
        <div className="bg-white/80 backdrop-blur-md border-b border-sky-100 px-6 py-4 flex items-center lg:hidden sticky top-0 z-20 shadow-sm">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 hover:bg-sky-50 rounded-xl transition-colors text-sky-600"
          >
            <Menu className="w-6 h-6" />
          </button>
          <div className="ml-4 flex items-center gap-3">
            <div className="w-8 h-8 bg-sky-500 rounded-lg flex items-center justify-center text-white font-bold text-sm shadow-md shadow-sky-200">
              A
            </div>
            <span className="font-bold text-slate-900">Alumni Admin</span>
          </div>
        </div>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
          
          <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Dashboard Overview</h1>
              <p className="text-slate-500">Welcome back, Admin</p>
            </div>
            
            <button
              onClick={handleUpgradeStudents}
              disabled={actionLoading === 'upgrade'}
              className="flex items-center gap-2 px-5 py-2.5 bg-white border border-sky-200 text-sky-600 font-semibold rounded-xl hover:bg-sky-50 hover:shadow-md transition-all disabled:opacity-50"
            >
              {actionLoading === 'upgrade' ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
              Sync Student Status
            </button>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* Total Users */}
            <div className="bg-white p-6 rounded-[2rem] shadow-xl shadow-sky-100/50 border border-sky-100 transition-transform hover:-translate-y-1">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-sky-100 rounded-2xl flex items-center justify-center text-sky-600">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-slate-900">{stats?.total_users || 0}</p>
                  <p className="text-sm font-medium text-slate-400">Total Users</p>
                </div>
              </div>
            </div>

            {/* Active Members */}
            <div className="bg-white p-6 rounded-[2rem] shadow-xl shadow-emerald-100/50 border border-emerald-100 transition-transform hover:-translate-y-1">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600">
                  <Activity className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-slate-900">{stats?.active_members || 0}</p>
                  <p className="text-sm font-medium text-slate-400">Active Members</p>
                </div>
              </div>
            </div>

            {/* Pending Events */}
            <div className="bg-white p-6 rounded-[2rem] shadow-xl shadow-violet-100/50 border border-violet-100 transition-transform hover:-translate-y-1">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-violet-100 rounded-2xl flex items-center justify-center text-violet-600">
                  <Calendar className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-slate-900">{stats?.pending_events || 0}</p>
                  <p className="text-sm font-medium text-slate-400">Pending Events</p>
                </div>
              </div>
            </div>

            {/* Pending Jobs */}
            <div className="bg-white p-6 rounded-[2rem] shadow-xl shadow-orange-100/50 border border-orange-100 transition-transform hover:-translate-y-1">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center text-orange-600">
                  <Briefcase className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-slate-900">{stats?.pending_jobs || 0}</p>
                  <p className="text-sm font-medium text-slate-400">Pending Jobs</p>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content Grid */}
          <div className="grid xl:grid-cols-2 gap-8 mb-8">
            
            {/* Pending Events Section */}
            <div className="bg-white rounded-[2rem] p-8 shadow-xl shadow-sky-100/50 border border-sky-100 flex flex-col">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-sky-500" />
                  Event Approvals
                </h2>
                <span className="bg-sky-100 text-sky-700 text-xs font-bold px-3 py-1 rounded-full">
                  {pendingEvents.length} Pending
                </span>
              </div>

              <div className="flex-1 overflow-y-auto max-h-[400px] pr-2 custom-scrollbar">
                {pendingEvents.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-slate-400 py-12">
                    <Check className="w-12 h-12 mb-3 opacity-20" />
                    <p>All events approved!</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {pendingEvents.map((event) => (
                      <div key={event.id} className="group p-4 bg-sky-50/50 hover:bg-sky-50 border border-sky-100 rounded-2xl transition-all flex items-center justify-between gap-4">
                        <div className="min-w-0">
                          <h3 className="font-bold text-slate-900 truncate">{event.title}</h3>
                          <div className="flex items-center gap-2 text-sm text-slate-500 mt-1">
                            <span>{event.department}</span>
                            <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                            <span>{new Date(event.event_date).toLocaleDateString()}</span>
                          </div>
                          {event.is_paid && (
                            <div className="mt-2">
                              <span className="inline-block bg-emerald-100 text-emerald-700 text-xs font-bold px-2 py-0.5 rounded-md">
                                ₹ {event.fee_amount / 100}
                              </span>
                            </div>
                          )}
                        </div>
                        <div className="flex shrink-0 gap-2">
                          <button
                            onClick={() => handleApproveEvent(event.id)}
                            disabled={actionLoading === `event-${event.id}`}
                            className="p-3 bg-white border border-emerald-200 text-emerald-600 rounded-xl hover:bg-emerald-50 shadow-sm transition-colors"
                            title="Approve"
                          >
                            {actionLoading === `event-${event.id}` ? (
                              <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                              <Check className="w-5 h-5" />
                            )}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Pending Jobs Section */}
            <div className="bg-white rounded-[2rem] p-8 shadow-xl shadow-sky-100/50 border border-sky-100 flex flex-col">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-orange-500" />
                  Job Approvals
                </h2>
                <span className="bg-orange-100 text-orange-700 text-xs font-bold px-3 py-1 rounded-full">
                  {pendingJobs.length} Pending
                </span>
              </div>

              <div className="flex-1 overflow-y-auto max-h-[400px] pr-2 custom-scrollbar">
                {pendingJobs.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-slate-400 py-12">
                    <Check className="w-12 h-12 mb-3 opacity-20" />
                    <p>All jobs approved!</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {pendingJobs.map((job) => (
                      <div key={job.id} className="group p-4 bg-orange-50/50 hover:bg-orange-50 border border-orange-100 rounded-2xl transition-all flex items-center justify-between gap-4">
                        <div className="min-w-0">
                          <h3 className="font-bold text-slate-900 truncate">{job.title}</h3>
                          <div className="flex items-center gap-2 text-sm text-slate-500 mt-1">
                            <span className="font-medium text-slate-700">{job.company}</span>
                            <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                            <span>{job.location}</span>
                          </div>
                          <div className="mt-2">
                             <span className="inline-block bg-white border border-slate-200 text-slate-600 text-xs font-semibold px-2 py-0.5 rounded-md">
                                {job.job_type}
                             </span>
                          </div>
                        </div>
                        <div className="flex shrink-0 gap-2">
                          <button
                            onClick={() => handleApproveJob(job.id)}
                            disabled={actionLoading === `job-${job.id}`}
                            className="p-3 bg-white border border-emerald-200 text-emerald-600 rounded-xl hover:bg-emerald-50 shadow-sm transition-colors"
                            title="Approve"
                          >
                            {actionLoading === `job-${job.id}` ? (
                              <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                              <Check className="w-5 h-5" />
                            )}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Revenue Section */}
          <div className="bg-gradient-to-r from-sky-600 to-blue-700 rounded-[2rem] p-8 text-white shadow-xl shadow-blue-200">
            <h2 className="text-xl font-bold mb-8 flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-sky-200" />
              Financial Overview
            </h2>
            
            <div className="grid md:grid-cols-3 gap-8 divide-y md:divide-y-0 md:divide-x divide-white/20">
              <div className="text-center md:text-left px-4">
                <p className="text-sky-200 text-sm font-medium mb-1 uppercase tracking-wider">Total Revenue</p>
                <div className="flex items-baseline justify-center md:justify-start gap-1">
                   <span className="text-2xl font-bold opacity-70">₹</span>
                   <span className="text-4xl font-extrabold">{stats?.total_revenue?.toLocaleString() || 0}</span>
                </div>
              </div>
              
              <div className="text-center px-4 pt-6 md:pt-0">
                <p className="text-sky-200 text-sm font-medium mb-1 uppercase tracking-wider">Total Transactions</p>
                <p className="text-4xl font-extrabold">{stats?.total_payments || 0}</p>
              </div>
              
              <div className="text-center md:text-right px-4 pt-6 md:pt-0">
                <p className="text-sky-200 text-sm font-medium mb-1 uppercase tracking-wider">Paid Memberships</p>
                <p className="text-4xl font-extrabold">{stats?.alumni || 0}</p>
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  )
}

export default AdminDashboard