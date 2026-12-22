import * as m from 'motion/react-m'
import type { ReactNode } from 'react'
import { riseIn, staggerChildren } from '@/utils/motion'

interface AuthLayoutProps {
  title: string
  intro?: ReactNode
  children: ReactNode
}

/** Large heading on one side, form on the other. Stacked on small screens. */
export function AuthLayout({ title, intro, children }: AuthLayoutProps) {
  return (
    <section className="relative isolate overflow-hidden">
      <div aria-hidden className="absolute inset-0 -z-10 projector-light mask-b-from-50%" />
      <m.div
        className="container-page grid gap-x-16 gap-y-10 pt-32 pb-20 lg:min-h-[84dvh] lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-end"
        variants={staggerChildren}
        initial="hidden"
        animate="visible"
      >
        <m.div variants={riseIn}>
          <h1 className="max-w-[9ch] type-display">{title}</h1>
          {intro && <p className="mt-6 max-w-[42ch] text-lg text-muted">{intro}</p>}
        </m.div>
        <m.div variants={riseIn}>{children}</m.div>
      </m.div>
    </section>
  )
}
