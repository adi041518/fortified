import { useEffect, useRef } from 'react'
import { animate, stagger, createScope } from 'animejs'

export function usePageEnter(selector = '[data-animate]') {
  const scopeRef = useRef<ReturnType<typeof createScope> | null>(null)

  useEffect(() => {
    scopeRef.current = createScope({ root: document.body }).add(() => {
      const elements = document.querySelectorAll(selector)
      if (elements.length === 0) return

      animate(elements, {
        y: [32, 0],
        opacity: [0, 1],
        duration: 800,
        delay: stagger(70, { start: 150 }),
        ease: 'outCubic',
      })
    })

    return () => scopeRef.current?.revert()
  }, [selector])
}

export function useStaggerReveal(
  containerRef: React.RefObject<HTMLElement | null>,
  itemSelector: string,
  deps: unknown[] = []
) {
  useEffect(() => {
    if (!containerRef.current) return

    const items = containerRef.current.querySelectorAll(itemSelector)
    if (items.length === 0) return

    const scope = createScope({ root: containerRef.current }).add(() => {
      animate(items, {
        y: [24, 0],
        opacity: [0, 1],
        duration: 700,
        delay: stagger(80, { start: 100 }),
        ease: 'outCubic',
      })
    })

    return () => scope.revert()
  }, deps)
}

export function useCountUp(
  ref: React.RefObject<HTMLElement | null>,
  target: number,
  duration = 1200,
  enabled = true
) {
  useEffect(() => {
    if (!ref.current || !enabled) return

    const obj = { value: 0 }
    const scope = createScope({ root: ref.current }).add(() => {
      animate(obj, {
        value: target,
        duration,
        ease: 'outExpo',
        onUpdate: () => {
          if (ref.current) {
            ref.current.textContent = Math.round(obj.value).toLocaleString()
          }
        },
      })
    })

    return () => scope.revert()
  }, [target, duration, enabled])
}

export function animateHeroText(containerRef: React.RefObject<HTMLElement | null>) {
  if (!containerRef.current) return

  const lines = containerRef.current.querySelectorAll('[data-hero-line]')
  const cta = containerRef.current.querySelectorAll('[data-hero-cta]')

  const scope = createScope({ root: containerRef.current }).add(() => {
    animate(lines, {
      y: [60, 0],
      opacity: [0, 1],
      duration: 1000,
      delay: stagger(120, { start: 300 }),
      ease: 'outExpo',
    })

    animate(cta, {
      y: [30, 0],
      opacity: [0, 1],
      duration: 800,
      delay: 900,
      ease: 'outCubic',
    })
  })

  return () => scope.revert()
}

export function animateFloatingOrbs(orbRefs: React.RefObject<HTMLElement | null>[]) {
  const scopes = orbRefs.map((ref, i) => {
    if (!ref.current) return null

    return createScope({ root: ref.current }).add(() => {
      animate(ref.current!, {
        y: [-15, 15],
        x: i % 2 === 0 ? [-8, 8] : [8, -8],
        duration: 4000 + i * 800,
        ease: 'inOutSine',
        loop: true,
        alternate: true,
      })
    })
  })

  return () => scopes.forEach((s) => s?.revert())
}
