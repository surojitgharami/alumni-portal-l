import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../App'
import { 
  Users, Calendar, Briefcase, Megaphone, Home, Image, CreditCard, 
  Mail, LayoutDashboard, Menu, X, LogOut, GraduationCap
} from 'lucide-react'

interface AdminLayoutProps {
  children: React.ReactNode
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const { logout } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/admin/dashboard' },
    { icon: Users, label: 'Add Faculty', path: '/admin/add-faculty' },
    { icon: Users, label: 'Add Alumni', path: '/admin/add-alumni' },
    { icon: Users, label: 'Alumni Accounts', path: '/admin/alumni' },
    { icon: Users, label: 'Approve Registrations', path: '/admin/registrations' },
    { icon: Calendar, label: 'Manage Events', path: '/admin/events' },
    { icon: Briefcase, label: 'Manage Jobs', path: '/admin/jobs' },
    { icon: Megaphone, label: 'Announcements', path: '/admin/announcements' },
    { icon: Home, label: 'Content Manager', path: '/admin/content' },
    { icon: Image, label: 'Gallery', path: '/admin/gallery' },
    { icon: CreditCard, label: 'Donations & Reports', path: '/admin/donations' },
    { icon: Mail, label: 'Mass Emails', path: '/admin/emails' }
  ]

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="flex h-screen bg-sky-50 font-sans text-slate-900">
      {/* Sidebar */}
      <aside 
        className={`${
          sidebarOpen ? 'w-72' : 'w-20'
        } bg-white border-r border-sky-100 transition-all duration-300 flex flex-col fixed h-full z-30 shadow-xl shadow-sky-100/50`}
      >
        {/* Sidebar Header */}
        <div className="h-20 flex items-center justify-between px-4 border-b border-sky-50">
          <div className={`flex items-center gap-3 overflow-hidden transition-all duration-300 ${sidebarOpen ? 'opacity-100' : 'opacity-0 w-0'}`}>
             <div className="w-10 h-10 bg-sky-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-sky-200">
                <GraduationCap className="w-6 h-6" />
             </div>
             <div>
                <h1 className="font-bold text-lg text-slate-900 leading-none">Alumni</h1>
                <p className="text-xs text-sky-500 font-bold tracking-wider">ADMIN</p>
             </div>
          </div>
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)} 
            className="p-2 rounded-xl hover:bg-sky-50 text-slate-400 hover:text-sky-600 transition-colors"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-1 custom-scrollbar">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group relative ${
                  isActive 
                    ? 'bg-sky-50 text-sky-600 shadow-sm' 
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className={`p-2 rounded-lg transition-colors ${
                  isActive ? 'bg-white text-sky-600 shadow-sm' : 'bg-slate-100 text-slate-500 group-hover:bg-white group-hover:text-slate-700'
                }`}>
                  <item.icon className="w-5 h-5" />
                </div>
                
                <span className={`font-medium whitespace-nowrap transition-all duration-300 ${
                  sidebarOpen ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4 absolute left-16'
                }`}>
                  {item.label}
                </span>

                {isActive && sidebarOpen && (
                  <div className="absolute right-3 w-1.5 h-1.5 rounded-full bg-sky-500"></div>
                )}
                
                {/* Tooltip for collapsed state */}
                {!sidebarOpen && (
                  <div className="absolute left-full ml-4 px-3 py-2 bg-slate-900 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50 shadow-xl">
                    {item.label}
                  </div>
                )}
              </button>
            )
          })}
        </nav>

        {/* Footer / Logout */}
        <div className="p-4 border-t border-sky-50">
          <button
            onClick={handleLogout}
            className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-red-500 hover:bg-red-50 transition-all duration-200 group ${!sidebarOpen && 'justify-center'}`}
          >
             <div className="p-2 bg-red-50 rounded-lg group-hover:bg-white transition-colors">
               <LogOut className="w-5 h-5" />
             </div>
             <span className={`font-bold whitespace-nowrap transition-all duration-300 ${
               sidebarOpen ? 'opacity-100' : 'opacity-0 w-0 hidden'
             }`}>
               Logout
             </span>
          </button>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${sidebarOpen ? 'ml-72' : 'ml-20'}`}>
        {/* Top Header */}
        <header className="h-20 bg-white/80 backdrop-blur-xl border-b border-sky-100 px-8 flex items-center justify-between sticky top-0 z-20">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Admin Console</h2>
            <p className="text-xs text-slate-500">Manage your portal efficiently</p>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-sky-50 rounded-full border border-sky-100">
               <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
               <span className="text-xs font-semibold text-sky-700">System Active</span>
            </div>
            <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center border border-slate-200">
              <span className="font-bold text-slate-600">A</span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-sky-50 p-6">
          {children}
        </main>
      </div>
    </div>
  )
}