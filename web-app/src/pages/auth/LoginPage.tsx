import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { login, clearError } from '../../features/auth/authSlice'
import { RootState, AppDispatch } from '../../features/store'
import { Truck, Eye, EyeOff, AlertCircle, ArrowRight } from 'lucide-react'
import MeshBackground from '../../components/effects/MeshBackground'
import FloatingOrbs from '../../components/effects/FloatingOrbs'
import { usePageEnter } from '../../hooks/useAnime'

const LoginPage = () => {
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const formRef = useRef<HTMLDivElement>(null)

  const dispatch = useDispatch<AppDispatch>()
  const navigate = useNavigate()
  const { isLoading, error, token } = useSelector((state: RootState) => state.auth)

  usePageEnter('[data-auth-animate]')

  useEffect(() => {
    if (token) navigate('/dashboard')
  }, [token, navigate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    dispatch(clearError())
    if (!phone || !password) return
    try {
      await dispatch(login({ phone, password })).unwrap()
    } catch {
      // handled by slice
    }
  }

  return (
    <MeshBackground className="min-h-[calc(100vh-4rem)] flex">
      <FloatingOrbs />
      <div className="flex w-full max-w-6xl mx-auto">
        {/* Left panel — branding */}
        <div className="hidden lg:flex flex-1 flex-col justify-center px-12 relative">
          <div data-auth-animate className="max-w-md">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 border border-accent/20 text-accent text-sm font-medium mb-8">
              <Truck className="h-4 w-4" />
              Welcome back
            </div>
            <h1 className="font-display text-5xl font-bold leading-tight mb-6">
              Sign in to your
              <span className="block gradient-text">freight dashboard</span>
            </h1>
            <p className="text-slate-400 text-lg leading-relaxed">
              Track loads, manage your fleet, and monitor shipments across India's highway network.
            </p>
          </div>
        </div>

        {/* Right panel — form */}
        <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
          <div ref={formRef} className="w-full max-w-md">
            <div data-auth-animate className="glass-card p-8 md:p-10">
              <div className="lg:hidden flex justify-center mb-6">
                <div className="bg-accent/10 border border-accent/20 p-3 rounded-xl">
                  <Truck className="h-8 w-8 text-accent" />
                </div>
              </div>

              <h2 className="font-display text-2xl font-bold text-white text-center mb-2">
                Sign in
              </h2>
              <p className="text-slate-400 text-center text-sm mb-8">
                No account?{' '}
                <Link to="/register" className="text-accent hover:text-accent-light font-medium transition-colors">
                  Create one free
                </Link>
              </p>

              <form className="space-y-5" onSubmit={handleSubmit}>
                {error && (
                  <div className="alert-error">
                    <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <div>
                  <label htmlFor="phone" className="label-text">Phone Number</label>
                  <input
                    id="phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="input-field"
                    placeholder="+91 98765 43210"
                  />
                </div>

                <div>
                  <label htmlFor="password" className="label-text">Password</label>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="input-field pr-12"
                      placeholder="Enter your password"
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-500 hover:text-slate-300"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>

                <button type="submit" disabled={isLoading} className="btn-primary w-full group">
                  {isLoading ? 'Signing in...' : 'Sign in'}
                  {!isLoading && <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />}
                </button>
              </form>

              <div className="mt-8 pt-6 divider">
                <p className="text-xs text-slate-500 text-center mb-3">Demo credentials</p>
                <div className="space-y-2 text-xs text-slate-400">
                  <div className="flex justify-between glass-card px-3 py-2 rounded-lg">
                    <span className="text-slate-500">Shipper</span>
                    <span className="font-mono">9876543210 / password123</span>
                  </div>
                  <div className="flex justify-between glass-card px-3 py-2 rounded-lg">
                    <span className="text-slate-500">Truck Owner</span>
                    <span className="font-mono">9123456789 / password123</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MeshBackground>
  )
}

export default LoginPage
