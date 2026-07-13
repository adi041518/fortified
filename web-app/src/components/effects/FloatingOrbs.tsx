import { useRef, useEffect } from 'react'
import { animateFloatingOrbs } from '../../hooks/useAnime'

export default function FloatingOrbs() {
  const orb1 = useRef<HTMLDivElement>(null)
  const orb2 = useRef<HTMLDivElement>(null)
  const orb3 = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const cleanup = animateFloatingOrbs([orb1, orb2, orb3])
    return cleanup
  }, [])

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div
        ref={orb1}
        className="absolute top-20 left-[10%] w-72 h-72 rounded-full bg-accent/10 blur-[80px]"
      />
      <div
        ref={orb2}
        className="absolute top-40 right-[15%] w-96 h-96 rounded-full bg-teal-400/8 blur-[100px]"
      />
      <div
        ref={orb3}
        className="absolute bottom-20 left-[40%] w-64 h-64 rounded-full bg-indigo-500/10 blur-[70px]"
      />
    </div>
  )
}
