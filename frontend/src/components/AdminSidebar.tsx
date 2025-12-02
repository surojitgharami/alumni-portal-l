import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, Users, Calendar, Briefcase, Megaphone, Settings, DollarSign, Lock,
  Upload, Plus, Eye, CheckCircle, FileText, Image, Mail, LogOut, ChevronDown, ChevronLeft, Menu
} from 'lucide-react'

// ... [Keep interfaces NavItem, NavSection, and navSections exactly the same] ...

interface NavItem {
  label: string
  icon: React.ReactNode
  path: string
}

interface NavSection {
  title: string
  items: NavItem[]
}

const navSections: NavSection[] = [
  {
    title: '',
    items: [
      { label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" />, path: '/admin/dashboard' }
    ]
  },
  {
    title: 'Users',
    items: [
      { label: 'Registrations', icon: <CheckCircle className="w-5 h-5" />, path: '/admin/registrations' },
      { label: 'Student Upload', icon: <Upload className="w-5 h-5" />, path: '/admin/student-upload' },
      { label: 'Faculty Accounts', icon: <Users className="w-5 h-5" />, path: '/admin/faculty' },
      { label: 'Add Faculty', icon: <Plus className="w-5 h-5" />, path: '/admin/add-faculty' },
      { label: 'Alumni Accounts', icon: <Eye className="w-5 h-5" />, path: '/admin/alumni' },
      { label: 'Add Alumni', icon: <Plus className="w-5 h-5" />, path: '/admin/add-alumni' },
    ]
  },
  {
    title: 'Events & Jobs',
    items: [
      { label: 'Manage Events', icon: <Calendar className="w-5 h-5" />, path: '/admin/events' },
      { label: 'Manage Jobs', icon: <Briefcase className="w-5 h-5" />, path: '/admin/jobs' }
    ]
  },
  {
    title: 'Communication',
    items: [
      { label: 'Announcements', icon: <Megaphone className="w-5 h-5" />, path: '/admin/announcements' },
      { label: 'Notices', icon: <FileText className="w-5 h-5" />, path: '/admin/notices' },
      { label: 'Mass Emails', icon: <Mail className="w-5 h-5" />, path: '/admin/mass-email' }
    ]
  },
  {
    title: 'Content Management',
    items: [
      { label: 'Homepage Editor', icon: <Settings className="w-5 h-5" />, path: '/admin/homepage' },
      { label: 'Gallery Manager', icon: <Image className="w-5 h-5" />, path: '/admin/gallery' },
      { label: 'Content Manager', icon: <Settings className="w-5 h-5" />, path: '/admin/content' }
    ]
  },
  {
    title: 'Finance',
    items: [
      { label: 'Payments', icon: <DollarSign className="w-5 h-5" />, path: '/admin/payments' },
      { label: 'Donations', icon: <DollarSign className="w-5 h-5" />, path: '/admin/donations' }
    ]
  },
  {
    title: 'System Tools',
    items: [
      { label: 'Audit Logs', icon: <Lock className="w-5 h-5" />, path: '/admin/audit-logs' }
    ]
  }
]

interface AdminSidebarProps {
  isOpen: boolean
  isCollapsed: boolean
  onClose: () => void
  onToggleCollapse: () => void
  onLogout: () => void
}

export default function AdminSidebar({
  isOpen,
  isCollapsed,
  onClose,
  onToggleCollapse,
  onLogout
}: AdminSidebarProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(navSections.filter(s => s.title).map(s => s.title))
  )

  const isActive = (path: string) => location.pathname === path

  const handleNavClick = (path: string) => {
    navigate(path)
    onClose()
  }

  const toggleSection = (title: string) => {
    if (isCollapsed) return 
    const newExpanded = new Set(expandedSections)
    if (newExpanded.has(title)) {
      newExpanded.delete(title)
    } else {
      newExpanded.add(title)
    }
    setExpandedSections(newExpanded)
  }

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-30 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static top-0 left-0 h-screen bg-white border-r border-sky-100 z-40 transition-all duration-300 ease-in-out flex flex-col overflow-hidden shadow-xl shadow-sky-100/50 ${
          isOpen ? 'w-72' : '-translate-x-full lg:translate-x-0'
        } ${isCollapsed ? 'lg:w-20' : 'lg:w-72'}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between h-20 px-4 border-b border-sky-50 flex-shrink-0">
          
          {/* EXPANDED VIEW LOGO */}
          {!isCollapsed && (
            <div className={`flex items-center gap-3 overflow-hidden transition-all duration-300 ${!isCollapsed ? 'opacity-100' : 'opacity-0 w-0'}`}>
               {/* Replaced Icon with Image */}
               <img 
                 src="/logo.png" 
                 alt="Alumni Logo" 
                 className="w-10 h-10 object-contain"
               />
               <div>
                  <h1 className="font-bold text-lg text-slate-900 leading-none">Alumni</h1>
                  <p className="text-xs text-sky-500 font-bold tracking-wider mt-0.5">ADMIN</p>
               </div>
            </div>
          )}

          {/* COLLAPSED VIEW LOGO */}
          {isCollapsed && (
            <div className="mx-auto">
               {/* Replaced 'A' box with Image */}
               <img 
                 src="/logo.png" 
                 alt="Logo" 
                 className="w-10 h-10 object-contain"
               />
            </div>
          )}

          <button
            onClick={onToggleCollapse}
            className="p-2 hover:bg-sky-50 text-slate-400 hover:text-sky-600 rounded-xl transition-colors hidden lg:flex flex-shrink-0"
            title={isCollapsed ? 'Expand' : 'Collapse'}
          >
            {isCollapsed ? (
              <Menu className="w-5 h-5" />
            ) : (
              <ChevronLeft className="w-5 h-5" />
            )}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-6 px-3 custom-scrollbar">
          {navSections.map((section) => (
            <div key={section.title || 'dashboard'} className={`mb-2 ${isCollapsed ? 'mb-4 border-b border-sky-50 pb-2 last:border-0' : ''}`}>
              {/* Section Header */}
              {section.title && !isCollapsed && (
                <button
                  onClick={() => toggleSection(section.title)}
                  className="w-full px-3 py-2 text-xs font-bold text-sky-400 uppercase tracking-wider hover:text-sky-600 transition-colors text-left flex items-center justify-between group"
                  title={section.title}
                >
                  <span className="overflow-hidden text-ellipsis">{section.title}</span>
                  <ChevronDown
                    className={`w-3 h-3 transition-transform flex-shrink-0 opacity-70 ${
                      expandedSections.has(section.title) ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              )}

              {/* Collapsed Mode Section Indicator */}
              {isCollapsed && section.title && (
                 <div className="w-full h-px bg-transparent mb-2"></div>
              )}

              {/* Menu Items */}
              <div
                className={`space-y-1 overflow-hidden transition-all duration-300 ease-in-out ${
                  !section.title || expandedSections.has(section.title) || isCollapsed
                    ? 'max-h-[800px] opacity-100'
                    : 'max-h-0 opacity-0'
                }`}
              >
                {section.items.map((item) => {
                  const active = isActive(item.path)
                  return (
                    <button
                      key={item.path}
                      onClick={() => handleNavClick(item.path)}
                      className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group relative ${
                        active
                          ? 'bg-sky-50 text-sky-600 shadow-sm shadow-sky-100'
                          : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                      } ${isCollapsed ? 'justify-center' : ''}`}
                    >
                      <div className={`p-1 rounded-lg transition-colors ${
                        active ? 'text-sky-600' : 'text-slate-400 group-hover:text-slate-600'
                      }`}>
                         <span className={`block transition-transform duration-200 ${active && isCollapsed ? 'scale-110' : 'group-hover:scale-110'}`}>
                           {item.icon}
                         </span>
                      </div>
                      
                      {!isCollapsed && <span className="truncate text-left font-medium text-sm">{item.label}</span>}
                      
                      {active && !isCollapsed && (
                        <div className="absolute right-2 w-1.5 h-1.5 rounded-full bg-sky-500"></div>
                      )}

                      {isCollapsed && (
                        <div className="absolute left-full ml-4 px-3 py-2 bg-slate-800 text-white text-xs font-medium rounded-md opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50 shadow-xl border border-slate-700">
                          {item.label}
                          <div className="absolute left-0 top-1/2 -translate-x-1 -translate-y-1/2 w-2 h-2 bg-slate-800 rotate-45 border-l border-b border-slate-700"></div>
                        </div>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-sky-50 mt-auto flex-shrink-0 bg-white">
          <button
            onClick={onLogout}
            title={isCollapsed ? 'Logout' : ''}
            className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-red-500 hover:bg-red-50 transition-all duration-200 group ${isCollapsed ? 'justify-center' : ''}`}
          >
            <div className="p-1">
               <LogOut className="w-5 h-5 flex-shrink-0 transition-transform group-hover:-translate-x-1" />
            </div>
            {!isCollapsed && <span className="font-bold text-sm">Logout</span>}
            
            {isCollapsed && (
              <div className="absolute left-full ml-4 px-3 py-2 bg-red-600 text-white text-xs font-medium rounded-md opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50 shadow-xl">
                Logout
                <div className="absolute left-0 top-1/2 -translate-x-1 -translate-y-1/2 w-2 h-2 bg-red-600 rotate-45"></div>
              </div>
            )}
          </button>
        </div>
      </aside>
    </>
  )
}