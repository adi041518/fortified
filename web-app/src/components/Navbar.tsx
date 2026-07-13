import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { logout } from '../features/auth/authSlice'
import { RootState } from '../features/store'
import { Menu, X, Truck, Package, User, LogOut, Home } from 'lucide-react'
import { animate, createScope } from 'animejs'

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const navRef = useRef<HTMLElement>(null)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const { token } = useSelector((state: RootState) => state.auth)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (!navRef.current) return
    const scope = createScope({ root: navRef.current }).add(() => {
      animate(navRef.current!, {
        y: [-20, 0],
        opacity: [0, 1],
        duration: 600,
        ease: 'outCubic',
      })
    })
    return () => scope.revert()
  }, [])

  const handleLogout = () => {
    dispatch(logout())
    navigate('/login')
  }

  const isActive = (path: string) => location.pathname === path

  const navItems = token
    ? [
        { to: '/dashboard', label: 'Dashboard', icon: Home },
        { to: '/loads', label: 'Loads', icon: Package },
        { to: '/trucks', label: 'Trucks', icon: Truck },
        { to: '/profile', label: 'Profile', icon: User },
      ]
    : []

  return (
    <nav
      ref={navRef}
      className={`sticky top-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-brand-bg/80 backdrop-blur-xl border-b border-white/[0.08] shadow-card'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="relative">
              <div className="absolute inset-0 bg-accent/20 rounded-xl blur-md group-hover:bg-accent/30 transition-all duration-300" />
              <div className="relative bg-accent/10 border border-accent/20 p-2 rounded-xl">
                <Truck className="h-5 w-5 text-accent" />
              </div>
            </div>
            <span className="font-display text-xl font-bold tracking-tight">
              Fort<span className="text-accent">ified</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {navItems.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className={isActive(to) ? 'nav-link-active px-4 py-2' : 'nav-link px-4 py-2'}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            ))}

            {token ? (
              <button onClick={handleLogout} className="btn-ghost ml-2 text-red-400 hover:text-red-300">
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            ) : (
              <div className="flex items-center gap-3 ml-4">
                <Link to="/login" className="btn-ghost">Login</Link>
                <Link to="/register" className="btn-primary text-sm py-2.5 px-5">
                  Get Started
                </Link>
              </div>
            )}
          </div>

          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors"
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="md:hidden border-t border-white/[0.08] bg-brand-bg/95 backdrop-blur-xl">
          <div className="px-4 py-4 space-y-1">
            {navItems.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                  isActive(to) ? 'bg-accent/10 text-accent' : 'text-slate-400 hover:bg-white/[0.06] hover:text-white'
                }`}
              >
                <Icon className="h-5 w-5" />
                {label}
              </Link>
            ))}
            {token ? (
              <button
                onClick={() => { handleLogout(); setIsOpen(false) }}
                className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10"
              >
                <LogOut className="h-5 w-5" />
                Logout
              </button>
            ) : (
              <>
                <Link to="/login" onClick={() => setIsOpen(false)} className="block px-4 py-3 rounded-xl text-slate-400 hover:bg-white/[0.06]">
                  Login
                </Link>
                <Link to="/register" onClick={() => setIsOpen(false)} className="block px-4 py-3 rounded-xl bg-accent/10 text-accent font-semibold">
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}

export default Navbar
