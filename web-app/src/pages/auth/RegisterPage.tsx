import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { register, clearError } from '../../features/auth/authSlice'
import { RootState, AppDispatch } from '../../features/store'
import { Truck, Eye, EyeOff, AlertCircle, CheckCircle, ArrowRight } from 'lucide-react'
import MeshBackground from '../../components/effects/MeshBackground'
import FloatingOrbs from '../../components/effects/FloatingOrbs'
import { usePageEnter } from '../../hooks/useAnime'
import { animate, createScope } from 'animejs'

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'shipper',
    language_pref: 'en',
    region_cluster: 'north-india',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [passwordStrength, setPasswordStrength] = useState(0)

  const dispatch = useDispatch<AppDispatch>()
  const navigate = useNavigate()
  const { isLoading, error, user } = useSelector((state: RootState) => state.auth)

  usePageEnter('[data-auth-animate]')

  useEffect(() => {
    if (user) navigate('/dashboard')
  }, [user, navigate])

  useEffect(() => {
    let strength = 0
    if (formData.password.length >= 8) strength++
    if (/[A-Z]/.test(formData.password)) strength++
    if (/[0-9]/.test(formData.password)) strength++
    if (/[^A-Za-z0-9]/.test(formData.password)) strength++
    setPasswordStrength(strength)

    if (formData.password) {
      const bar = document.querySelector('[data-strength-bar]')
      if (bar) {
        const scope = createScope().add(() => {
          animate(bar, {
            width: `${(strength / 4) * 100}%`,
            duration: 400,
            ease: 'outCubic',
          })
        })
        return () => scope.revert()
      }
    }
  }, [formData.password])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    dispatch(clearError())

    if (formData.password !== formData.confirmPassword) {
      alert('Passwords do not match')
      return
    }
    if (passwordStrength < 3) {
      alert('Password is too weak. Please use a stronger password.')
      return
    }

    const { confirmPassword, ...registerData } = formData
    try {
      await dispatch(register(registerData)).unwrap()
    } catch {
      // handled by slice
    }
  }

  const strengthColors = ['bg-white/10', 'bg-red-500', 'bg-yellow-500', 'bg-emerald-500', 'bg-emerald-400']
  const strengthLabels = ['', 'Weak', 'Moderate', 'Strong', 'Very strong']

  return (
    <MeshBackground className="min-h-[calc(100vh-4rem)] flex">
      <FloatingOrbs />
      <div className="flex w-full max-w-6xl mx-auto">
        <div className="hidden lg:flex flex-1 flex-col justify-center px-12">
          <div data-auth-animate className="max-w-md">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 border border-accent/20 text-accent text-sm font-medium mb-8">
              <Truck className="h-4 w-4" />
              Join the network
            </div>
            <h1 className="font-display text-5xl font-bold leading-tight mb-6">
              Start moving freight
              <span className="block gradient-text">across India</span>
            </h1>
            <p className="text-slate-400 text-lg leading-relaxed">
              Whether you're a shipper, truck owner, or broker — Fortified connects you to India's highway freight ecosystem.
            </p>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
          <div className="w-full max-w-md">
            <div data-auth-animate className="glass-card p-8 md:p-10">
              <h2 className="font-display text-2xl font-bold text-white text-center mb-2">
                Create account
              </h2>
              <p className="text-slate-400 text-center text-sm mb-8">
                Already have one?{' '}
                <Link to="/login" className="text-accent hover:text-accent-light font-medium transition-colors">
                  Sign in
                </Link>
              </p>

              <form className="space-y-4" onSubmit={handleSubmit}>
                {error && (
                  <div className="alert-error">
                    <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <div>
                  <label htmlFor="name" className="label-text">Full Name</label>
                  <input id="name" name="name" type="text" required value={formData.name} onChange={handleChange} className="input-field" placeholder="Your full name" />
                </div>

                <div>
                  <label htmlFor="phone" className="label-text">Phone Number</label>
                  <input id="phone" name="phone" type="tel" required value={formData.phone} onChange={handleChange} className="input-field" placeholder="+91 98765 43210" />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="role" className="label-text">I am a</label>
                    <select id="role" name="role" value={formData.role} onChange={handleChange} className="select-field">
                      <option value="shipper">Shipper</option>
                      <option value="truck_owner">Truck Owner</option>
                      <option value="broker">Broker</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="language_pref" className="label-text">Language</label>
                    <select id="language_pref" name="language_pref" value={formData.language_pref} onChange={handleChange} className="select-field">
                      <option value="en">English</option>
                      <option value="hi">Hindi</option>
                      <option value="te">Telugu</option>
                      <option value="mr">Marathi</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="region_cluster" className="label-text">Operating Region</label>
                  <select id="region_cluster" name="region_cluster" value={formData.region_cluster} onChange={handleChange} className="select-field">
                    <option value="north-india">North India</option>
                    <option value="south-india">South India</option>
                    <option value="east-india">East India</option>
                    <option value="west-india">West India</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="password" className="label-text">Password</label>
                  <div className="relative">
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={formData.password}
                      onChange={handleChange}
                      className="input-field pr-12"
                      placeholder="Create a strong password"
                    />
                    <button type="button" className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-500 hover:text-slate-300" onClick={() => setShowPassword(!showPassword)}>
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                  {formData.password && (
                    <div className="mt-2">
                      <div className="h-1.5 w-full bg-white/[0.06] rounded-full overflow-hidden">
                        <div data-strength-bar className={`h-full rounded-full transition-colors ${strengthColors[passwordStrength]}`} style={{ width: 0 }} />
                      </div>
                      <div className="flex justify-between mt-1">
                        <span className="text-xs text-slate-500">{strengthLabels[passwordStrength]}</span>
                      </div>
                      <div className="mt-2 space-y-1">
                        {[
                          { check: formData.password.length >= 8, label: '8+ characters' },
                          { check: /[A-Z]/.test(formData.password), label: 'Uppercase letter' },
                          { check: /[0-9]/.test(formData.password), label: 'Number' },
                        ].map(({ check, label }) => (
                          <div key={label} className="flex items-center text-xs text-slate-500">
                            <CheckCircle className={`h-3 w-3 mr-1.5 ${check ? 'text-emerald-400' : 'text-slate-600'}`} />
                            {label}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="label-text">Confirm Password</label>
                  <input id="confirmPassword" name="confirmPassword" type="password" required value={formData.confirmPassword} onChange={handleChange} className="input-field" placeholder="Confirm password" />
                </div>

                <button type="submit" disabled={isLoading} className="btn-primary w-full group mt-2">
                  {isLoading ? 'Creating account...' : 'Create Account'}
                  {!isLoading && <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />}
                </button>

                <p className="text-xs text-slate-500 text-center">
                  By registering, you agree to our Terms of Service and Privacy Policy.
                </p>
              </form>
            </div>
          </div>
        </div>
      </div>
    </MeshBackground>
  )
}

export default RegisterPage
