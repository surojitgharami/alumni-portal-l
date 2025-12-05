import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../App'
import { verifyRegistration, signup } from '../services/auth'
import { createPaymentOrder, verifyPayment, openRazorpayCheckout } from '../services/payments'
import FormField from '../components/FormField'
import Modal from '../components/Modal'
import { 
  CheckCircle, AlertCircle, Loader2, CreditCard, ArrowLeft, 
  GraduationCap, ChevronDown, Check 
} from 'lucide-react'

// --- CONSTANTS ---
const DEPARTMENTS = [
  { value: 'CSE', label: 'Computer Science & Engineering' },
  { value: 'ECE', label: 'Electronics & Communication' },
  { value: 'EEE', label: 'Electrical & Electronics' },
  { value: 'MECH', label: 'Mechanical Engineering' },
  { value: 'CIVIL', label: 'Civil Engineering' },
  { value: 'IT', label: 'Information Technology' },
  { value: 'CHEM', label: 'Chemical Engineering' }
]

const PASSOUT_YEARS = Array.from({ length: 10 }, (_, i) => {
  const year = new Date().getFullYear() + 1 - i
  return { value: year.toString(), label: year.toString() }
})

// --- CUSTOM SELECT ---
const CustomSelect = ({ label, name, value, onChange, options, placeholder, icon: Icon }) => {
  const [isOpen, setIsOpen] = useState(false)
  const selectedOption = options.find(opt => opt.value === value)

  const handleSelect = (selectedValue) => {
    const event = {
      target: {
        name: name,
        value: selectedValue
      }
    }
    onChange(event)
    setIsOpen(false)
  }

  return (
    <div className="relative group">
      <label className="block text-sm font-semibold text-slate-700 mb-2 ml-1">
        {label} <span className="text-red-500">*</span>
      </label>

      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`
          w-full text-left px-4 py-3.5 rounded-xl border flex items-center justify-between
          transition-all duration-200
          ${isOpen 
            ? 'border-sky-500 ring-4 ring-sky-500/10 bg-white shadow-lg shadow-sky-100' 
            : 'border-slate-200 bg-slate-50/50 hover:bg-white hover:border-sky-300'
          }
        `}
      >
        <div className="flex items-center gap-3">
          {Icon && <Icon className={`w-5 h-5 ${isOpen ? 'text-sky-500' : 'text-slate-400'}`} />}
          <span className={!selectedOption ? 'text-slate-400' : 'text-slate-700 font-medium'}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </div>
        <ChevronDown
          className={`w-5 h-5 text-slate-400 transition-transform ${isOpen ? 'rotate-180 text-sky-500' : ''}`}
        />
      </button>

      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-30 bg-transparent"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute z-40 w-full mt-2 bg-white border border-slate-100 rounded-xl shadow-xl shadow-sky-100/50 max-h-60 overflow-y-auto">
            <div className="p-1.5 space-y-1">
              {options.map(option => (
                <div
                  key={option.value}
                  onClick={() => handleSelect(option.value)}
                  className={`
                    px-4 py-3 rounded-lg cursor-pointer flex items-center justify-between
                    ${value === option.value 
                      ? 'bg-sky-50 text-sky-700 font-semibold' 
                      : 'hover:bg-slate-50 hover:text-slate-900'
                    }
                  `}
                >
                  <span>{option.label}</span>
                  {value === option.value && <Check className="w-4 h-4 text-sky-600" />}
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function Signup() {
  const navigate = useNavigate()
  const { setAuth } = useAuth()

  const [step, setStep] = useState(1)
  const [isPending, setIsPending] = useState(false)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showPaymentModal, setShowPaymentModal] = useState(false)

  const [verifyForm, setVerifyForm] = useState({
    registration_number: '',
    department: '',
    passout_year: ''
  })

  const [profileForm, setProfileForm] = useState({
    name: '',
    dob: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: ''
  })

  const [verifiedData, setVerifiedData] = useState(null)

  const handleVerifyChange = (e) => {
    setVerifyForm({ ...verifyForm, [e.target.name]: e.target.value })
    setError('')
  }

  const handleProfileChange = (e) => {
    setProfileForm({ ...profileForm, [e.target.name]: e.target.value })
    setError('')
  }

  // ------------------ STEP 1: VERIFY ------------------
  const handleVerifySubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const result = await verifyRegistration({
        registration_number: verifyForm.registration_number,
        department: verifyForm.department,
        passout_year: parseInt(verifyForm.passout_year)
      })

      // --- Updated Logic ---
      if (result.valid) {
        setVerifiedData(result.student_record)
        if (result.student_record?.name) {
          setProfileForm(prev => ({ ...prev, name: result.student_record.name }))
        }
      } else {
        setVerifiedData(null) // allow unverified signup
      }

      setStep(2)
    } catch (err) {
      // still allow moving to step 2
      setVerifiedData(null)
      setStep(2)
    } finally {
      setLoading(false)
    }
  }

  // ------------------ STEP 2: SIGNUP ------------------
  const handleSignupSubmit = async (e) => {
    e.preventDefault()

    if (profileForm.password !== profileForm.confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (profileForm.password.length < 8) {
      setError('Password must be at least 8 characters')
      return
    }

    setLoading(true)
    setError('')

    try {
      const result = await signup({
        name: profileForm.name,
        dob: profileForm.dob,
        department: verifyForm.department,
        phone: profileForm.phone,
        email: profileForm.email,
        registration_number: verifyForm.registration_number,
        passout_year: parseInt(verifyForm.passout_year),
        password: profileForm.password
      })

      // --- Updated Logic ---
      if (result.pending) {
        setIsPending(true)
        setStep(3)
      } else {
        setAuth(result.user, result.access_token)
        setShowPaymentModal(true)
      }

    } catch (err) {
      setError(err.response?.data?.detail || 'Signup failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // ------------------ PAYMENT ------------------
  const handlePayMembership = async () => {
    setLoading(true)
    try {
      const orderData = await createPaymentOrder({
        amount: 50000,
        purpose: 'membership'
      })

      openRazorpayCheckout(
        orderData,
        { name: profileForm.name, email: profileForm.email, phone: profileForm.phone },
        'membership',
        async (response) => {
          try {
            await verifyPayment({ ...response, purpose: 'membership' })

            const user = JSON.parse(localStorage.getItem('user') || '{}')
            user.membership_status = 'active'
            localStorage.setItem('user', JSON.stringify(user))

            navigate('/dashboard')
          } catch {
            setError('Payment verification failed')
          }
        },
        () => {
          setLoading(false)
        }
      )
    } catch {
      setError('Failed to create payment order')
      setLoading(false)
    }
  }

  const skipPayment = () => {
    setShowPaymentModal(false)
    navigate('/dashboard')
  }

  // ---------------------------------------------------
  //                    RETURN UI (UNCHANGED STYLE)
  // ---------------------------------------------------
  return (
    <div className="min-h-screen flex bg-white font-sans">
      
      {/* LEFT SIDE GRAPHICS */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-sky-500 to-sky-700 items-center justify-center relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-blue-900/20 rounded-full blur-3xl" />

        <div className="relative z-10 max-w-xl px-12 text-center">
          <Link to="/" className="inline-flex items-center gap-3 mb-10 bg-white/10 backdrop-blur-md px-6 py-3 rounded-full border border-white/20 hover:bg-white/20">
            <ArrowLeft className="w-5 h-5 text-white" />
            <span className="text-white font-medium">Back to Home</span>
          </Link>

          <h1 className="text-5xl font-extrabold text-white mb-6 leading-tight">
            Join the <br/>Network
          </h1>
          <p className="text-xl text-sky-50 leading-relaxed font-light mb-8">
            Connect with peers, mentors, and alumni opportunities.
          </p>

          <div className="grid grid-cols-2 gap-6 mt-8 max-w-sm mx-auto">
            <div className="bg-white/10 backdrop-blur-sm p-4 rounded-2xl border border-white/10">
              <GraduationCap className="w-8 h-8 text-sky-200 mb-2 mx-auto" />
              <p className="text-white font-bold">Verified Only</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm p-4 rounded-2xl border border-white/10">
              <CheckCircle className="w-8 h-8 text-sky-200 mb-2 mx-auto" />
              <p className="text-white font-bold">Secure Access</p>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE FORM */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 bg-sky-50 overflow-y-auto">
        <div className="max-w-[500px] w-full py-8">

          <Link to="/" className="lg:hidden flex items-center gap-2 text-slate-500 mb-8 hover:text-sky-600">
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Link>

          <div className="bg-white rounded-[2rem] shadow-xl shadow-sky-100 p-8 md:p-10 border border-white">

            {/* LOGO */}
            <div className="text-center mb-8">
              <Link to="/" className="inline-block mb-4">
                <img src="/logo.png" alt="Logo" className="h-16 w-auto mx-auto" />
              </Link>
              <h2 className="text-2xl font-bold text-slate-900">Create Account</h2>

              {/* PROGRESS STEPS */}
              <div className="flex items-center justify-center gap-3 mt-6">
                <div className={`flex items-center gap-2 ${step >= 1 ? 'text-sky-600 font-bold' : 'text-slate-400'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${step >= 1 ? 'bg-sky-50 border-sky-500' : 'bg-white border-slate-200'}`}>
                    1
                  </div>
                  <span className="text-sm hidden sm:inline">Verify</span>
                </div>

                <div className={`w-12 h-0.5 ${step >= 2 ? 'bg-sky-500' : 'bg-slate-200'}`} />

                <div className={`flex items-center gap-2 ${step >= 2 ? 'text-sky-600 font-bold' : 'text-slate-400'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${step >= 2 ? 'bg-sky-50 border-sky-500' : 'bg-white border-slate-200'}`}>
                    2
                  </div>
                  <span className="text-sm hidden sm:inline">Profile</span>
                </div>

                {isPending && (
                  <>
                    <div className={`w-12 h-0.5 ${step === 3 ? 'bg-sky-500' : 'bg-slate-200'}`} />
                    <div className={`flex items-center gap-2 ${step === 3 ? 'text-sky-600 font-bold' : 'text-slate-400'}`}>
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${step === 3 ? 'bg-sky-50 border-sky-500' : 'bg-white border-slate-200'}`}>
                        3
                      </div>
                      <span className="text-sm hidden sm:inline">Pending</span>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* ERROR BOX */}
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-3 text-red-600">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <p className="text-sm font-medium">{error}</p>
              </div>
            )}

            {/* STEP 1 */}
            {step === 1 && (
              <form onSubmit={handleVerifySubmit} className="space-y-5">
                <div className="bg-sky-50/50 p-4 rounded-xl border border-sky-100">
                  <p className="text-slate-600 text-sm text-center">
                    Enter your university details to verify eligibility.
                  </p>
                </div>

                <FormField
                  label="Registration Number"
                  name="registration_number"
                  value={verifyForm.registration_number}
                  onChange={handleVerifyChange}
                  placeholder="e.g., 2310001...."
                  required
                />

                <CustomSelect
                  label="Department"
                  name="department"
                  value={verifyForm.department}
                  onChange={handleVerifyChange}
                  options={DEPARTMENTS}
                  placeholder="Select Department"
                />

                <CustomSelect
                  label="Passout Year"
                  name="passout_year"
                  value={verifyForm.passout_year}
                  onChange={handleVerifyChange}
                  options={PASSOUT_YEARS}
                  placeholder="Select Year"
                  icon={GraduationCap}
                />

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 bg-sky-500 hover:bg-sky-600 text-white font-bold rounded-xl flex justify-center gap-2"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Verify & Continue'}
                </button>
              </form>
            )}

            {/* STEP 2 */}
            {step === 2 && (
              <form onSubmit={handleSignupSubmit} className="space-y-5">

                {verifiedData && (
                  <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-emerald-700">
                    <CheckCircle className="w-5 h-5" />
                    <p className="text-sm font-medium">Verified: {verifyForm.registration_number}</p>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="md:col-span-2">
                    <FormField
                      label="Full Name"
                      name="name"
                      value={profileForm.name}
                      onChange={handleProfileChange}
                      required
                    />
                  </div>

                  <FormField
                    label="Date of Birth"
                    name="dob"
                    type="date"
                    value={profileForm.dob}
                    onChange={handleProfileChange}
                    required
                  />

                  <FormField
                    label="Phone Number"
                    name="phone"
                    type="tel"
                    value={profileForm.phone}
                    onChange={handleProfileChange}
                    placeholder="10-digit mobile"
                    required
                  />
                </div>

                <FormField
                  label="Email Address"
                  name="email"
                  type="email"
                  value={profileForm.email}
                  onChange={handleProfileChange}
                  required
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <FormField
                    label="Password"
                    name="password"
                    type="password"
                    value={profileForm.password}
                    onChange={handleProfileChange}
                    placeholder="Min 8 chars"
                    required
                  />

                  <FormField
                    label="Confirm Password"
                    name="confirmPassword"
                    type="password"
                    value={profileForm.confirmPassword}
                    onChange={handleProfileChange}
                    placeholder="Confirm"
                    required
                  />
                </div>

                <div className="flex gap-3 mt-6">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="flex-1 py-3.5 bg-white border-2 border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50"
                  >
                    Back
                  </button>

                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-[2] py-3.5 bg-sky-500 hover:bg-sky-600 text-white font-bold rounded-xl flex justify-center gap-2"
                  >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Create Account'}
                  </button>
                </div>
              </form>
            )}

            {/* STEP 3 - PENDING APPROVAL */}
            {step === 3 && isPending && (
              <div className="text-center py-8 px-4">

                <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-10 h-10 text-yellow-600" />
                </div>

                <h2 className="text-2xl font-bold text-slate-900 mb-2">
                  Request Submitted!
                </h2>

                <p className="text-slate-600 mb-6">
                  Your signup request has been sent for admin verification.
                </p>

                <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6">
                  <p className="text-sm text-yellow-800">
                    <strong>Next Steps:</strong><br />
                    Admin will review your details and approve your account within 24–48 hours.
                    Once approved, you will receive an email and can then log in.
                  </p>
                </div>

                <Link to="/login" className="w-full py-3.5 px-4 bg-sky-500 text-white font-bold rounded-xl inline-block">
                  Go to Login
                </Link>
              </div>
            )}

            {/* FOOTER */}
            <div className="mt-8 pt-6 border-t border-slate-100 text-center">
              <p className="text-slate-600 text-sm">
                Already have an account?{' '}
                <Link to="/login" className="text-sky-600 font-bold hover:underline">
                  Login here
                </Link>
              </p>
            </div>

          </div>
        </div>
      </div>

      {/* PAYMENT MODAL */}
      <Modal isOpen={showPaymentModal} onClose={skipPayment} title="Complete Your Membership">
        <div className="text-center p-4">
          <div className="w-20 h-20 bg-sky-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CreditCard className="w-10 h-10 text-sky-600" />
          </div>

          <h3 className="text-xl font-bold text-slate-900 mb-3">Activate Membership</h3>

          <p className="text-slate-500 mb-8">
            Pay the one-time fee to unlock all alumni features.
          </p>

          <div className="bg-slate-50 rounded-2xl p-6 mb-8 border">
            <p className="text-4xl font-extrabold text-slate-900">₹ 500</p>
            <p className="text-sm text-slate-500">One-time fee</p>
          </div>

          <button
            onClick={handlePayMembership}
            disabled={loading}
            className="w-full py-4 bg-sky-500 hover:bg-sky-600 text-white font-bold rounded-xl flex justify-center gap-2"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Pay Now Securely'}
          </button>

          <button
            onClick={skipPayment}
            className="w-full py-3 text-slate-400 hover:text-slate-600 text-sm"
          >
            Skip for now (Limited Access)
          </button>
        </div>
      </Modal>
    </div>
  )
}

export default Signup
