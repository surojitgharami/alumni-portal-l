import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Menu } from 'lucide-react'
import AdminSidebar from './AdminSidebar' // Import the file created above

// IMPORTANT: Do NOT import useAuth from '../App' here directly to avoid Circular Dependency
// import { useAuth } from '../App' 

interface AdminLayoutProps {
  children: React.ReactNode
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const navigate = useNavigate()
  
  // NOTE: Ideally move useAuth to a separate 'context/AuthContext.js' file
  // For now, we use a placeholder to prevent the crash
  // const { logout } = useAuth() 
  const logout = () => {
    // Placeholder logout logic
    localStorage.removeItem('token')
    navigate('/login')
  }

  // Layout State
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isMobileOpen, setIsMobileOpen] = useState(false)

  return (
    <div className="flex h-screen bg-sky-50 font-sans text-slate-900 overflow-hidden">
      
      {/* Reusable Sidebar Component */}
      <AdminSidebar
        isOpen={isMobileOpen}
        isCollapsed={isCollapsed}
        onClose={() => setIsMobileOpen(false)}
        onToggleCollapse={() => setIsCollapsed(!isCollapsed)}
        onLogout={logout}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        
        {/* Top Header */}
        <header className="h-20 bg-white/80 backdrop-blur-xl border-b border-sky-100 px-4 lg:px-8 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-4">
            {/* Mobile Menu Toggle */}
            <button 
              onClick={() => setIsMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 hover:bg-slate-100 rounded-lg"
            >
              <Menu className="w-6 h-6 text-slate-600" />
            </button>
            
            {/* Desktop Expand Toggle (Visible when collapsed) */}
            {isCollapsed && (
              <button 
                onClick={() => setIsCollapsed(false)}
                className="hidden lg:block p-2 -ml-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-sky-600"
              >
                <Menu className="w-6 h-6" />
              </button>
            )}

            <div>
              <h2 className="text-xl font-bold text-slate-800">Admin Console</h2>
              <p className="text-xs text-slate-500 hidden sm:block">Manage your portal efficiently</p>
            </div>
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

        {/* Page Content Rendered Here */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-sky-50 p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  )
}