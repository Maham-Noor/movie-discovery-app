import { domMax, LazyMotion, MotionConfig } from 'motion/react'
import type { ReactNode } from 'react'
import { FavouritesProvider } from '@/viewmodels/FavouritesProvider'
import { SessionProvider } from '@/viewmodels/SessionProvider'

/** Everything components expect to find above them. */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    // LazyMotion with `m` components keeps the animation code smaller.
    // domMax includes the layout animations used by the navigation marker.
    // reducedMotion="user" drops movement for people who ask their system to.
    <LazyMotion features={domMax} strict>
      <MotionConfig reducedMotion="user">
        <SessionProvider>
          <FavouritesProvider>{children}</FavouritesProvider>
        </SessionProvider>
      </MotionConfig>
    </LazyMotion>
  )
}
