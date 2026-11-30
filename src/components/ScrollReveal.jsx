import { motion } from 'framer-motion'

/**
 * Wraps children and springs them into view when they enter the viewport.
 * Uses Framer Motion — works reliably with Vite + Tailwind v4.
 *
 * Props:
 *   delay   - seconds offset before animation starts (use for stagger)
 *   from    - 'bottom' | 'left' | 'right'
 *   className - forwarded to the wrapper div
 */
export default function ScrollReveal({ children, delay = 0, from = 'bottom', className = '' }) {
  const hidden = {
    opacity: 0,
    y:      from === 'bottom' ? 48  : 0,
    x:      from === 'left'   ? -48 : from === 'right' ? 48 : 0,
    scaleY: from === 'bottom' ? 0.94 : 1,
  }

  const visible = {
    opacity: 1,
    y: 0,
    x: 0,
    scaleY: 1,
    transition: {
      duration: 0.65,
      delay,
      ease: [0.16, 1, 0.3, 1],
    },
  }

  return (
    <motion.div
      className={className}
      initial={hidden}
      whileInView={visible}
      viewport={{ once: true, margin: '-32px' }}
      style={{ transformOrigin: 'bottom center' }}
    >
      {children}
    </motion.div>
  )
}
