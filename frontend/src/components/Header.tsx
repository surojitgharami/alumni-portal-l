import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../App'
import { 
  Home, Calendar, Briefcase, LogOut, Menu, X, Heart, 
  ChevronDown, Users, User, Settings, LayoutDashboard 
} from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import api from '../services/api'
import NotificationBell from './NotificationBell'

export default function Header() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [communityMenuOpen, setCommunityMenuOpen] = useState(false)
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null)
  
  const profileMenuRef = useRef<HTMLDivElement>(null)
  const communityMenuRef = useRef<HTMLDivElement>(null)

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const handleProfileClick = () => {
    if (user?.role === 'faculty') {
      navigate('/faculty-profile')
    } else {
      navigate('/profile')
    }
    setProfileMenuOpen(false)
  }

  useEffect(() => {
    const fetchProfilePhoto = async () => {
      try {
        const response = await api.get('/api/profile')
        if (response.data.profile_photo_url) {
          setProfilePhoto(response.data.profile_photo_url)
        }
      } catch (err) {
        console.log('Could not fetch profile photo')
      }
    }
    if (user) {
      fetchProfilePhoto()
    }
  }, [user])

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setProfileMenuOpen(false)
      }
      if (communityMenuRef.current && !communityMenuRef.current.contains(event.target as Node)) {
        setCommunityMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/events', label: 'Events', icon: Calendar },
    { path: '/jobs', label: 'Jobs', icon: Briefcase },
    { path: '/donate', label: 'Donate', icon: Heart }
  ]

  const isActive = (path: string) => location.pathname === path

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          
          {/* LEFT: Logo */}
          <Link to="/dashboard" className="flex items-center gap-3 group">
            <div className="relative">
              <img 
                src="/logo.png" 
                alt="Logo" 
                className="h-10 w-auto object-contain transition-transform group-hover:scale-105" 
              />
            </div>
            <span className="text-xl font-bold text-slate-900 tracking-tight hidden sm:block">
              Alumni<span className="text-sky-500">Portal</span>
            </span>
          </Link>

          {/* CENTER: Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-50/80 p-1.5 rounded-2xl border border-slate-100/50 backdrop-blur-sm">
            {navItems.map((item) => {
              const isDonate = item.label === 'Donate'
              
              // Conditional styles for Donate vs Normal Links
              const activeStyle = isDonate 
                ? 'bg-white text-red-500 shadow-sm shadow-red-100' 
                : 'bg-white text-sky-600 shadow-sm shadow-slate-200'
              
              const inactiveStyle = isDonate 
                ? 'text-slate-500 hover:text-red-600 hover:bg-red-50' 
                : 'text-slate-500 hover:text-slate-900 hover:bg-white/50'

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all duration-200 group ${
                    isActive(item.path) ? activeStyle : inactiveStyle
                  }`}
                >
                  <item.icon 
                    className={`w-4 h-4 transition-colors ${
                      isActive(item.path) 
                        ? (isDonate ? 'text-red-500' : 'text-sky-500') 
                        : `opacity-70 ${isDonate ? 'group-hover:text-red-500' : ''}`
                    }`} 
                  />
                  {item.label}
                </Link>
              )
            })}
            
            {/* Community Dropdown */}
            <div className="relative" ref={communityMenuRef}>
              <button
                onClick={() => setCommunityMenuOpen(!communityMenuOpen)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all duration-200 group ${
                  communityMenuOpen 
                    ? 'bg-white text-violet-600 shadow-sm shadow-violet-100' 
                    : 'text-slate-500 hover:text-violet-600 hover:bg-violet-50'
                }`}
              >
                <Users className={`w-4 h-4 transition-colors ${
                  communityMenuOpen ? 'text-violet-600' : 'opacity-70 group-hover:text-violet-600'
                }`} />
                Community
                <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${
                  communityMenuOpen ? 'rotate-180 text-violet-600' : 'group-hover:text-violet-600'
                }`} />
              </button>
              
              {communityMenuOpen && (
                <div className="absolute left-1/2 -translate-x-1/2 mt-3 w-48 bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-200">
                  <div className="p-1.5">
                    <button
                      onClick={() => {
                        navigate('/faculty')
                        setCommunityMenuOpen(false)
                      }}
                      className="w-full text-left px-3 py-2.5 text-sm font-medium text-slate-600 hover:text-amber-700 hover:bg-amber-50 rounded-xl transition-colors flex items-center gap-3 group"
                    >
                      <div className="p-1.5 bg-amber-100 rounded-lg text-amber-600 group-hover:bg-amber-200 transition-colors"><Users className="w-4 h-4" /></div>
                      Faculty
                    </button>
                    <button
                      onClick={() => {
                        navigate('/alumni')
                        setCommunityMenuOpen(false)
                      }}
                      className="w-full text-left px-3 py-2.5 text-sm font-medium text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-xl transition-colors flex items-center gap-3 mt-1 group"
                    >
                      <div className="p-1.5 bg-emerald-100 rounded-lg text-emerald-600 group-hover:bg-emerald-200 transition-colors"><Users className="w-4 h-4" /></div>
                      Alumni
                    </button>
                  </div>
                </div>
              )}
            </div>
          </nav>

          {/* RIGHT: Actions & Profile */}
          <div className="hidden md:flex items-center gap-4">
            {user && (
              <div className="hover:bg-slate-50 p-2 rounded-full transition-colors">
                <NotificationBell />
              </div>
            )}
            
            {user && (
              <div className="relative pl-4 border-l border-slate-200" ref={profileMenuRef}>
                <button
                  onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                  className="flex items-center gap-3 group outline-none"
                >
                  <div className="text-right hidden lg:block">
                    <p className="text-sm font-bold text-slate-900 leading-none">{user.name.split(' ')[0]}</p>
                    <p className="text-xs text-slate-500 font-medium capitalize mt-1">{user.role}</p>
                  </div>
                  <div className={`relative w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm overflow-hidden transition-all ring-2 ring-transparent group-hover:ring-sky-100 ${profileMenuOpen ? 'ring-sky-200' : ''}`}>
                    {profilePhoto ? (
                      <img src={profilePhoto} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center">
                        {user.name.charAt(0)}
                      </div>
                    )}
                  </div>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${profileMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {profileMenuOpen && (
                  <div className="absolute right-0 mt-4 w-56 bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2">
                    <div className="p-4 border-b border-slate-50 bg-slate-50/50 lg:hidden">
                      <p className="text-sm font-bold text-slate-900">{user.name}</p>
                      <p className="text-xs text-slate-500 capitalize">{user.role}</p>
                    </div>
                    <div className="p-2">
                      <button
                        onClick={handleProfileClick}
                        className="w-full text-left px-3 py-2.5 text-sm font-medium text-slate-600 hover:text-sky-600 hover:bg-sky-50 rounded-xl flex items-center gap-3 transition-colors"
                      >
                        <User className="w-4 h-4" />
                        My Profile
                      </button>
                      <button
                        onClick={() => {
                          navigate('/profile')
                          setProfileMenuOpen(false)
                        }}
                        className="w-full text-left px-3 py-2.5 text-sm font-medium text-slate-600 hover:text-sky-600 hover:bg-sky-50 rounded-xl flex items-center gap-3 transition-colors"
                      >
                        <Settings className="w-4 h-4" />
                        Settings
                      </button>
                      <div className="h-px bg-slate-100 my-1"></div>
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-xl flex items-center gap-3 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 text-slate-500 hover:bg-slate-100 rounded-xl transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white absolute w-full z-40 shadow-xl animate-in slide-in-from-top-5">
          <div className="p-4 space-y-2">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${
                  isActive(item.path)
                    ? 'bg-sky-50 text-sky-600'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </Link>
            ))}
            <div className="h-px bg-slate-100 my-2"></div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 w-full font-medium transition-colors"
            >
              <LogOut className="w-5 h-5" />
              Logout
            </button>
          </div>
        </div>
      )}
    </header>
  )
}