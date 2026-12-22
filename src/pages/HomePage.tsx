import * as m from 'motion/react-m'
import { CollectionSection } from '@/components/movies/CollectionSection'
import { HomeSearch } from '@/components/search/HomeSearch'
import { usePageTitle } from '@/hooks/usePageTitle'
import { starterCollection } from '@/models/collections'
import { riseIn, staggerChildren } from '@/utils/motion'

export function HomePage() {
  usePageTitle()

  return (
    <>
      <section className="relative isolate flex min-h-[78dvh] items-end overflow-hidden">
        <m.div
          aria-hidden
          className="absolute inset-0 -z-10 projector-light mask-b-from-50%"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.6 }}
        />
        <m.div
          className="container-page pt-32 pb-10"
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
          <m.div className="mt-9 max-w-2xl" variants={riseIn}>
            <HomeSearch />
          </m.div>
        </m.div>
      </section>
      <CollectionSection collection={starterCollection} />
    </>
  )
}
