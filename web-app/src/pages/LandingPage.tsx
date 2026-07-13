import { useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Truck, Shield, MapPin, Zap, ArrowRight, Route, IndianRupee, BarChart3 } from 'lucide-react'
import MeshBackground from '../components/effects/MeshBackground'
import FloatingOrbs from '../components/effects/FloatingOrbs'
import { animateHeroText, useStaggerReveal } from '../hooks/useAnime'
import { animate, createScope, stagger } from 'animejs'

const stats = [
  { value: '12K+', label: 'Active Loads' },
  { value: '8.5K', label: 'Verified Trucks' },
  { value: '98%', label: 'Match Rate' },
  { value: '₹2.4Cr', label: 'Monthly GMV' },
]

const features = [
  {
    icon: Zap,
    title: 'Smart Matching',
    description: 'AI-powered algorithm pairs loads with optimal trucks by route, timing, and price — in seconds.',
    accent: 'text-accent',
    bg: 'bg-accent/10 border-accent/20',
  },
  {
    icon: Shield,
    title: 'Secure Payments',
    description: 'Escrow-based transactions protect both parties. Funds release only on confirmed delivery.',
    accent: 'text-emerald-400',
    bg: 'bg-emerald-500/10 border-emerald-500/20',
  },
  {
    icon: MapPin,
    title: 'Live Tracking',
    description: 'Real-time GPS across India\'s highway network. Know exactly where your cargo is, always.',
    accent: 'text-sky-400',
    bg: 'bg-sky-500/10 border-sky-500/20',
  },
]

const steps = [
  { num: '01', title: 'Post or Find', desc: 'Shippers post loads, truck owners browse available freight', icon: Truck },
  { num: '02', title: 'Smart Match', desc: 'Algorithm finds optimal pairings by route and capacity', icon: Route },
  { num: '03', title: 'Book & Track', desc: 'Confirm booking and monitor shipment in real-time', icon: MapPin },
  { num: '04', title: 'Get Paid', desc: 'Secure escrow releases payment on delivery confirmation', icon: IndianRupee },
]

const LandingPage = () => {
  const heroRef = useRef<HTMLDivElement>(null)
  const featuresRef = useRef<HTMLDivElement>(null)
  const stepsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!heroRef.current) return
    const cleanup = animateHeroText(heroRef)
    return cleanup
  }, [])

  useStaggerReveal(featuresRef, '[data-feature]', [])
  useStaggerReveal(stepsRef, '[data-step]', [])

  useEffect(() => {
    const statsEl = document.querySelectorAll('[data-stat]')
    if (statsEl.length === 0) return

    const scope = createScope().add(() => {
      animate(statsEl, {
        y: [20, 0],
        opacity: [0, 1],
        duration: 700,
        delay: stagger(100, { start: 1200 }),
        ease: 'outCubic',
      })
    })
    return () => scope.revert()
  }, [])

  return (
    <div className="relative">
      {/* Hero */}
      <MeshBackground className="min-h-[92vh] flex items-center">
        <FloatingOrbs />
        <div ref={heroRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32 w-full">
          <div className="max-w-4xl">
            <div data-hero-line className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 border border-accent/20 text-accent text-sm font-medium mb-8">
              <BarChart3 className="h-4 w-4" />
              India's Highway Freight Network
            </div>

            <h1 data-hero-line className="font-display text-5xl md:text-7xl lg:text-8xl font-bold leading-[1.05] tracking-tight mb-6">
              Freight matching,
              <span className="block gradient-text">reimagined.</span>
            </h1>

            <p data-hero-line className="text-lg md:text-xl text-slate-400 max-w-2xl leading-relaxed mb-10">
              Connect shippers with verified truck owners across India's highway corridors.
              Automated matching, escrow payments, and live GPS tracking — all in one platform.
            </p>

            <div data-hero-cta className="flex flex-wrap gap-4">
              <Link to="/register" className="btn-primary text-base group">
                Get Started Free
                <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link to="/login" className="btn-secondary text-base">
                Sign In
              </Link>
            </div>
          </div>

          {/* Stats bar */}
          <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat) => (
              <div key={stat.label} data-stat className="glass-card p-5 text-center">
                <div className="font-display text-2xl md:text-3xl font-bold text-white mb-1">{stat.value}</div>
                <div className="text-sm text-slate-500">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </MeshBackground>

      {/* Features — Bento Grid */}
      <section className="py-24 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16" data-animate>
            <h2 className="font-display text-4xl md:text-5xl font-bold mb-4">
              Built for the <span className="gradient-text">open road</span>
            </h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              Everything you need to move freight efficiently across India's highway network.
            </p>
          </div>

          <div ref={featuresRef} className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {features.map((feature) => (
              <div
                key={feature.title}
                data-feature
                className="glass-card-hover p-8 group cursor-default"
              >
                <div className={`inline-flex p-3 rounded-xl border ${feature.bg} mb-6 group-hover:scale-110 transition-transform duration-300`}>
                  <feature.icon className={`h-6 w-6 ${feature.accent}`} />
                </div>
                <h3 className="font-display text-xl font-bold text-white mb-3">{feature.title}</h3>
                <p className="text-slate-400 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 bg-brand-card/50 relative">
        <div className="absolute inset-0 bg-grid-pattern bg-grid opacity-20 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl md:text-5xl font-bold mb-4">How it works</h2>
            <p className="text-slate-400 text-lg">Four steps from load to delivery</p>
          </div>

          <div ref={stepsRef} className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {steps.map((step, i) => (
              <div key={step.num} data-step className="relative text-center group">
                {i < steps.length - 1 && (
                  <div className="hidden md:block absolute top-10 left-[60%] w-[80%] h-px bg-gradient-to-r from-accent/40 to-transparent" />
                )}
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-accent/10 border border-accent/20 mb-6 group-hover:shadow-glow-sm transition-all duration-300">
                  <step.icon className="h-8 w-8 text-accent" />
                </div>
                <div className="font-display text-xs font-bold text-accent/60 tracking-widest mb-2">{step.num}</div>
                <h3 className="font-display text-lg font-bold text-white mb-2">{step.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 relative overflow-hidden">
        <FloatingOrbs />
        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <h2 className="font-display text-4xl md:text-5xl font-bold mb-6" data-animate>
            Ready to move freight <span className="gradient-text">smarter?</span>
          </h2>
          <p className="text-slate-400 text-lg mb-10 max-w-2xl mx-auto" data-animate>
            Join thousands of shippers and truck owners already using Fortified across India.
          </p>
          <Link to="/register" className="btn-primary text-lg px-10 py-4 group" data-animate>
            Start Your Journey
            <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </section>
    </div>
  )
}

export default LandingPage
