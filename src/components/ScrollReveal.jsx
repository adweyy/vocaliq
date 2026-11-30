import { useEffect, useRef, useState } from 'react'

/**
 * Wraps children and animates them into view when they enter the viewport.
 * Uses a spring cubic-bezier for a "genie" pop-up feel.
 *
 * Props:
 *   delay   - ms offset before animation starts (use for stagger effects)
 *   from    - 'bottom' | 'left' | 'right'
 *   className - forwarded to the wrapper div
 */
export default function ScrollReveal({ children, delay = 0, from = 'bottom', className = '' }) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          obs.disconnect()
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -32px 0px' }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  const hiddenTransform = {
    bottom: 'translateY(52px) scaleY(0.94)',
    left:   'translateX(-52px)',
    right:  'translateX(52px)',
  }[from]

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0) scaleY(1) translateX(0)' : hiddenTransform,
        transition: `opacity 0.65s cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms,
                     transform 0.65s cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms`,
        transformOrigin: 'bottom center',
        willChange: 'transform, opacity',
      }}
    >
      {children}
    </div>
  )
}
