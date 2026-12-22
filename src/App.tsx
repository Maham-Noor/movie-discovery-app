import { domMax, LazyMotion, MotionConfig } from 'motion/react'
import { AppRoutes } from '@/routes/AppRoutes'

export function App() {
  return (
    // LazyMotion with `m` components keeps the animation code smaller.
    // domMax includes the layout animations used by the navigation marker.
    // reducedMotion="user" drops movement for people who ask their system to.
    <LazyMotion features={domMax} strict>
      <MotionConfig reducedMotion="user">
        <AppRoutes />
      </MotionConfig>
    </LazyMotion>
  )
}
