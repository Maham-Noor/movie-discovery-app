import * as m from 'motion/react-m'
import { usePageTitle } from '@/hooks/usePageTitle'
import { riseIn, staggerChildren } from '@/utils/motion'

export function HomePage() {
  usePageTitle()

  return (
    <div className="relative isolate flex min-h-dvh items-end overflow-hidden">
      <m.div
        aria-hidden
        className="absolute inset-0 -z-10 projector-light"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.6 }}
      />
      <m.div
        className="container-page pt-32 pb-16 sm:pb-24"
        variants={staggerChildren}
        initial="hidden"
        animate="visible"
      >
        <m.h1 className="max-w-[11ch] type-display" variants={riseIn}>
          Find a film worth your evening
        </m.h1>
        <m.p className="mt-7 max-w-[46ch] text-lg text-muted" variants={riseIn}>
          Search by title, or describe the mood you’re in and get films that fit it, with the
          reason each one was picked.
        </m.p>
      </m.div>
    </div>
  )
}
