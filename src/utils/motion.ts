import type { Variants } from 'motion/react'

/** Shared timing, so everything in the app moves the same way. */
const EASE_OUT_SOFT = [0.22, 1, 0.36, 1] as const

/** Put on a parent: its children enter one after another. */
export const staggerChildren: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
}

/** Put on a child of `staggerChildren`. */
export const riseIn: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE_OUT_SOFT } },
}
