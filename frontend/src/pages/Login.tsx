import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../App'
import { login } from '../services/auth'
import FormField from '../components/FormField'
import { AlertCircle, Loader2, ArrowLeft } from 'lucide-react'

function Login() {
  const navigate = useNavigate()
  const { setAuth } = useAuth()
  
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  
  const [form, setForm] = useState({
    email: '',
    password: ''
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setError('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const result = await login(form)
      setAuth(result.user, result.access_token)
      // Redirect to admin dashboard if admin, otherwise to regular dashboard
      navigate(result.user.role === 'admin' ? '/admin/dashboard' : '/dashboard')
    } catch (err: unknown) {
      interface ApiError {
        response?: {
          data?: {
            detail?: string
          }
        }
      }
      const apiError = err as ApiError
      setError(apiError.response?.data?.detail || 'Login failed. Please check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex bg-white font-sans">
      
      {/* LEFT SIDE - Description & Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-sky-500 to-sky-700 items-center justify-center relative overflow-hidden">
        {/* Abstract Background Shapes */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-blue-900/20 rounded-full blur-3xl"></div>
        
        <div className="relative z-10 max-w-xl px-12 text-center">
          <Link to="/" className="inline-flex items-center gap-3 mb-10 bg-white/10 backdrop-blur-md px-6 py-3 rounded-full border border-white/20 hover:bg-white/20 transition-all">
            <ArrowLeft className="w-5 h-5 text-white" />
            <span className="text-white font-medium">Back to Home</span>
          </Link>
          
          <h1 className="text-5xl font-extrabold text-white mb-6 leading-tight drop-shadow-sm">
            Welcome Back to <br/>MAKAUT Alumni
          </h1>
          <p className="text-xl text-sky-50 leading-relaxed font-light">
            Reconnect with your batchmates, unlock exclusive career opportunities, and stay updated with campus news. Your community awaits.
          </p>
          
          {/* Optional: Add small stat or quote here */}
          <div className="mt-12 pt-8 border-t border-white/20 flex justify-center gap-8">
            <div>
               <p className="text-3xl font-bold text-white">5000+</p>
               <p className="text-sky-200 text-sm">Alumni</p>
            </div>
            <div>
               <p className="text-3xl font-bold text-white">100+</p>
               <p className="text-sky-200 text-sm">Events</p>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 bg-sky-50">
        <div className="max-w-[450px] w-full">
          {/* Mobile Back Link */}
          <Link to="/" className="lg:hidden flex items-center gap-2 text-slate-500 mb-8 hover:text-sky-600 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Link>

          <div className="bg-white rounded-[2rem] shadow-xl shadow-sky-100 p-8 md:p-12 border border-white">
            <div className="text-center mb-8">
              <Link to="/" className="inline-block mb-6">
                <img 
                  src="/logo.png" 
                  alt="MAKAUT Alumni Logo" 
                  className="h-20 w-auto mx-auto object-contain hover:scale-105 transition-transform" 
                />
              </Link>
              <h2 className="text-3xl font-bold text-slate-900">Sign In</h2>
              <p className="text-slate-500 mt-3">Enter your credentials to access your account</p>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-3 text-red-600 animate-pulse">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <p className="text-sm font-medium">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <FormField
                label="Email Address"
                name="email"
                type="email"
                placeholder="name@example.com"
                value={form.email}
                onChange={handleChange}
                required
              />

              <div className="relative">
                <FormField
                  label="Password"
                  name="password"
                  type="password"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={handleChange}
                  required
                />
                <div className="text-right mt-1">
                  <a href="#" className="text-xs font-medium text-sky-600 hover:text-sky-700 hover:underline">
                    Forgot Password?
                  </a>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-4 bg-sky-500 hover:bg-sky-600 text-white font-bold rounded-xl shadow-lg shadow-sky-200 hover:shadow-sky-300 transition-all transform hover:-translate-y-0.5 flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Sign In'}
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-slate-100 text-center">
              <p className="text-slate-600 text-sm">
                Don't have an account?{' '}
                <Link to="/signup" className="text-sky-600 hover:text-sky-700 font-bold hover:underline">
                  Create Account
                </Link>
              </p>
            </div>
          </div>
          
          <p className="text-center text-slate-400 text-xs mt-8">
            &copy; {new Date().getFullYear()} Alumni Portal. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login