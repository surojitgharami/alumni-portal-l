import { useAuth } from '../App'
import { Link } from 'react-router-dom'
import { 
  Calendar, Briefcase, User, AlertTriangle, CreditCard, ArrowRight, 
  Award, Gift, Upload, GraduationCap, CheckCircle2, BarChart3, 
  Settings, MessageSquare, Megaphone, Users 
} from 'lucide-react'
import { useState } from 'react'
import { createPaymentOrder, verifyPayment, openRazorpayCheckout } from '../services/payments'

export default function Dashboard() {
  const { user, refreshUser } = useAuth()
  const [paymentLoading, setPaymentLoading] = useState(false)

  if (!user) return null

  const isFaculty = user.role === 'faculty'
  const isAlumni = user.role === 'alumni'
  const isAdmin = user.role === 'admin'
  const isPaidMember = user.membership_status === 'active'

  const handlePayMembership = async () => {
    setPaymentLoading(true)
    try {
      // 1. Create Order (500 INR = 50000 paise)
      const orderData = await createPaymentOrder({
        amount: 50000, 
        purpose: 'membership'
      })

      // 2. Open Checkout (Logo is handled in payments.js)
      openRazorpayCheckout(
        orderData,
        { name: user.name, email: user.email, phone: user.phone },
        'membership',
        async (response: any) => {
          try {
            await verifyPayment({
              ...response,
              purpose: 'membership'
            })
            const storedUser = JSON.parse(localStorage.getItem('user') || '{}')
            storedUser.membership_status = 'active'
            localStorage.setItem('user', JSON.stringify(storedUser))
            refreshUser()
          } catch (error) {
            console.error('Payment verification failed:', error)
            alert('Payment verified but status update failed. Please contact admin.')
          }
          setPaymentLoading(false)
        },
        () => {
          setPaymentLoading(false)
        }
      )
    } catch (error) {
      console.error('Failed to create payment order:', error)
      alert('Could not initiate payment. Please try again.')
      setPaymentLoading(false)
    }
  }

  const QuickActionCard = ({ to, icon: Icon, title, desc, colorClass = "text-sky-600 bg-sky-100" }: any) => (
    <Link 
      to={to} 
      className="group bg-white p-5 rounded-2xl shadow-sm border border-slate-100 hover:shadow-xl hover:shadow-sky-100 hover:border-sky-200 transition-all duration-300 transform hover:-translate-y-1 flex items-center gap-4"
    >
      <div className={`p-3 rounded-xl ${colorClass} group-hover:scale-110 transition-transform`}>
        <Icon className="w-6 h-6" />
      </div>
      <div className="flex-1">
        <h3 className="font-bold text-slate-800 group-hover:text-sky-600 transition-colors">{title}</h3>
        {desc && <p className="text-xs text-slate-500 mt-0.5">{desc}</p>}
      </div>
      <div className="text-slate-300 group-hover:text-sky-500 transition-colors">
        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
      </div>
    </Link>
  )

  return (
    <div className="min-h-screen bg-sky-50 font-sans">
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Welcome Hero Section with Logo */}
        <div className="relative rounded-[2rem] overflow-hidden bg-gradient-to-r from-sky-500 to-blue-600 shadow-xl shadow-blue-200 mb-10 text-white">
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-white/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-60 h-60 bg-blue-900/20 rounded-full blur-3xl"></div>
          
          <div className="relative z-10 p-8 md:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-6">
              {/* Added Logo Here */}
              <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-sm">
                <img src="/logo.png" alt="Logo" className="w-16 h-16 object-contain" />
              </div>
              <div>
                <h1 className="text-3xl md:text-4xl font-bold mb-2">Welcome back, {user.name.split(' ')[0]}! 👋</h1>
                <p className="text-sky-100 text-lg max-w-xl">
                  Stay connected, explore new opportunities, and grow with your alumni community.
                </p>
              </div>
            </div>

            {!isPaidMember && !isFaculty && !isAdmin && (
               <button 
                 onClick={handlePayMembership}
                 disabled={paymentLoading}
                 className="px-6 py-3 bg-white text-sky-600 font-bold rounded-xl shadow-lg hover:bg-sky-50 transition-all transform hover:scale-105 active:scale-95 flex items-center gap-2 whitespace-nowrap"
               >
                 {paymentLoading ? (
                   <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-sky-600"></div>
                 ) : (
                   <CreditCard className="w-5 h-5" />
                 )}
                 Activate Membership (₹500)
               </button>
            )}
          </div>
        </div>

        {/* Membership Alert (If Unpaid) */}
        {!isFaculty && !isPaidMember && !isAdmin && (
          <div className="mb-10 bg-amber-50 border border-amber-200 rounded-2xl p-6 flex flex-col md:flex-row items-center gap-4 animate-in slide-in-from-top-4">
            <div className="p-3 bg-amber-100 text-amber-600 rounded-full shrink-0">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-amber-900 text-lg">Limited Access</h3>
              <p className="text-amber-700 text-sm">
                Your account is currently restricted. Pay the one-time membership fee (₹500) to verify your alumni status and access job postings, directory, and events.
              </p>
            </div>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {/* Role Card */}
          <div className="bg-white p-6 rounded-[1.5rem] border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="w-14 h-14 bg-sky-100 rounded-2xl flex items-center justify-center text-sky-600">
              <User className="w-7 h-7" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-400 uppercase tracking-wider">Role</p>
              <p className="text-xl font-bold text-slate-800 capitalize">{user.role}</p>
            </div>
          </div>

          {!isFaculty && (
            <>
              {/* Membership Status */}
              <div className="bg-white p-6 rounded-[1.5rem] border border-slate-100 shadow-sm flex items-center gap-4">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${isPaidMember ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'}`}>
                  {isPaidMember ? <CheckCircle2 className="w-7 h-7" /> : <CreditCard className="w-7 h-7" />}
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-400 uppercase tracking-wider">Status</p>
                  <p className={`text-xl font-bold capitalize ${isPaidMember ? 'text-emerald-600' : 'text-red-500'}`}>
                    {user.membership_status === 'active' ? 'Active Member' : 'Pending'}
                  </p>
                </div>
              </div>

              {/* Batch Year */}
              <div className="bg-white p-6 rounded-[1.5rem] border border-slate-100 shadow-sm flex items-center gap-4">
                <div className="w-14 h-14 bg-violet-100 rounded-2xl flex items-center justify-center text-violet-600">
                  <GraduationCap className="w-7 h-7" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-400 uppercase tracking-wider">Class Of</p>
                  <p className="text-xl font-bold text-slate-800">{user.passout_year || 'N/A'}</p>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Quick Actions Grid */}
        <div className="mb-10">
          <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
            <span className="w-2 h-8 bg-sky-500 rounded-full"></span>
            Quick Actions
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {isAdmin ? (
              <>
                <QuickActionCard to="/admin/dashboard" title="Admin Dashboard" desc="Platform overview & stats" icon={BarChart3} />
                <QuickActionCard to="/admin/student-upload" title="Import Students" desc="Bulk upload student data" icon={Upload} colorClass="text-emerald-600 bg-emerald-100" />
                <QuickActionCard to="/admin/events" title="Manage Events" desc="Approve and create events" icon={Calendar} colorClass="text-violet-600 bg-violet-100" />
                <QuickActionCard to="/admin/jobs" title="Manage Jobs" desc="Oversee job postings" icon={Briefcase} colorClass="text-orange-600 bg-orange-100" />
                <QuickActionCard to="/admin/payments" title="Finance & Payments" desc="Track revenue and fees" icon={CreditCard} colorClass="text-pink-600 bg-pink-100" />
                <QuickActionCard to="/admin/content" title="Content Manager" desc="Edit site content" icon={Settings} colorClass="text-slate-600 bg-slate-100" />
              </>
            ) : isFaculty ? (
              <>
                <QuickActionCard to="/faculty-profile" title="My Profile" desc="View personal details" icon={User} />
                <QuickActionCard to="/faculty/events" title="Events" desc="Manage department events" icon={Calendar} colorClass="text-violet-600 bg-violet-100" />
                <QuickActionCard to="/faculty/alumni" title="Alumni Directory" desc="View department alumni" icon={Users} colorClass="text-emerald-600 bg-emerald-100" />
                <QuickActionCard to="/faculty/jobs" title="Jobs" desc="Review job postings" icon={Briefcase} colorClass="text-orange-600 bg-orange-100" />
                <QuickActionCard to="/faculty/achievements" title="Achievements" desc="Verify alumni success" icon={Award} colorClass="text-yellow-600 bg-yellow-100" />
                <QuickActionCard to="/faculty/announcements" title="Announcements" desc="Post updates" icon={Megaphone} colorClass="text-pink-600 bg-pink-100" />
              </>
            ) : isAlumni ? (
              <>
                <QuickActionCard to="/profile" title="Edit Profile" desc="Update your information" icon={Settings} colorClass="text-slate-600 bg-slate-100" />
                <QuickActionCard to="/jobs" title="Career Center" desc="Find or post jobs" icon={Briefcase} colorClass="text-orange-600 bg-orange-100" />
                <QuickActionCard to="/events" title="Events" desc="Register for meetups" icon={Calendar} colorClass="text-violet-600 bg-violet-100" />
                <QuickActionCard to="/alumni/directory" title="Alumni Directory" desc="Find batchmates" icon={Users} colorClass="text-emerald-600 bg-emerald-100" />
                <QuickActionCard to="/alumni/achievements" title="Share Success" desc="Post an achievement" icon={Award} colorClass="text-yellow-600 bg-yellow-100" />
                <QuickActionCard to="/discussion" title="Discussions" desc="Join the conversation" icon={MessageSquare} colorClass="text-pink-600 bg-pink-100" />
                <QuickActionCard to="/donate" title="Give Back" desc="Support your alma mater" icon={Gift} colorClass="text-red-600 bg-red-100" />
              </>
            ) : (
              <>
                <QuickActionCard to="/profile" title="Complete Profile" desc="Update details" icon={User} />
                <QuickActionCard to="/jobs" title="View Jobs" desc="Browse opportunities" icon={Briefcase} colorClass="text-orange-600 bg-orange-100" />
                <QuickActionCard to="/events" title="Events" desc="See what's happening" icon={Calendar} colorClass="text-violet-600 bg-violet-100" />
              </>
            )}
          </div>
        </div>

        {/* Profile Summary Section */}
        {!isFaculty && !isAdmin && (
          <div className="bg-white rounded-[2rem] border border-slate-100 shadow-lg shadow-slate-100 p-8">
            <h2 className="text-xl font-bold text-slate-900 mb-6">Profile Summary</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
              <div className="flex justify-between items-center py-3 border-b border-slate-50">
                <span className="text-slate-500 font-medium">Full Name</span>
                <span className="text-slate-900 font-bold">{user.name}</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-slate-50">
                <span className="text-slate-500 font-medium">Department</span>
                <span className="text-slate-900 font-bold">{user.department || 'Not Set'}</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-slate-50">
                <span className="text-slate-500 font-medium">Registration No.</span>
                <span className="text-slate-900 font-bold font-mono bg-slate-50 px-2 py-1 rounded">{user.registration_number}</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-slate-50">
                <span className="text-slate-500 font-medium">Email Address</span>
                <span className="text-slate-900 font-bold">{user.email}</span>
              </div>
            </div>
            <div className="mt-8 flex justify-end">
               <Link to="/profile" className="text-sky-600 font-bold hover:text-sky-700 hover:underline">
                 View Full Profile &rarr;
               </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}