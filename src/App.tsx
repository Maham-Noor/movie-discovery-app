import { domAnimation, LazyMotion, MotionConfig } from 'motion/react'
import { AppRoutes } from '@/routes/AppRoutes'

export function App() {
  return (
    // LazyMotion with `m` components ships a smaller bundle than `motion`.
    // reducedMotion="user" drops movement for people who ask their system to.
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <AppRoutes />
      </MotionConfig>
    </LazyMotion>
  )
}
