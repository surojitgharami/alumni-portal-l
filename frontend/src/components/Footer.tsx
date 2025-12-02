import { Link } from 'react-router-dom'

function Footer() {
  return (
    <footer className="bg-white border-t border-sky-100 py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-2">
            <img 
              src="/logo.png" 
              alt="Alumni Portal Logo" 
              className="h-6 w-auto object-contain" 
            />
            <span className="font-bold text-base text-slate-900 tracking-tight">
              Alumni<span className="text-sky-500">Portal</span>
            </span>
          </div>

          {/* Navigation Links */}
          <div className="flex flex-wrap justify-center gap-6 text-sm font-medium text-slate-500">
            <Link to="#" className="hover:text-sky-600 transition-colors">Privacy Policy</Link>
            <Link to="#" className="hover:text-sky-600 transition-colors">Terms of Service</Link>
            <Link to="#" className="hover:text-sky-600 transition-colors">Help Center</Link>
          </div>

          {/* Copyright */}
          <p className="text-sm text-slate-400">
            &copy; {new Date().getFullYear()} Alumni Portal. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer