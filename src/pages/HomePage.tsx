import * as m from 'motion/react-m'
import { CollectionRow } from '@/components/home/CollectionRow'
import { FilmOfTheDay } from '@/components/home/FilmOfTheDay'
import { GenreBrowser } from '@/components/home/GenreBrowser'
import { MoodSection } from '@/components/home/MoodSection'
import { RecentRow } from '@/components/home/RecentRow'
import { HomeSearch } from '@/components/search/HomeSearch'
import { usePageTitle } from '@/hooks/usePageTitle'
import { directedByWomen, shortFilms, starterCollection } from '@/models/collections'
import { riseIn, staggerChildren } from '@/utils/motion'

export function HomePage() {
  usePageTitle()

  return (
    <>
      <section className="relative isolate overflow-hidden">
        <m.div
          aria-hidden
          className="absolute inset-0 -z-10 projector-light mask-b-from-50%"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.6 }}
        />
        <m.div
          className="container-page grid gap-x-16 gap-y-14 pt-32 pb-20 lg:min-h-[84dvh] lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:pt-28"
          variants={staggerChildren}
          initial="hidden"
          animate="visible"
        >
          <div>
            <m.h1 className="max-w-[11ch] type-display" variants={riseIn}>
              Find a film worth your evening
            </m.h1>
            <m.p className="mt-7 max-w-[46ch] text-lg text-muted" variants={riseIn}>
              Search by title, look through films picked by hand, or describe a mood and get ideas.
            </m.p>
            <m.div className="mt-9 max-w-2xl" variants={riseIn}>
              <HomeSearch />
            </m.div>
          </div>
          <m.div variants={riseIn}>
            <FilmOfTheDay />
          </m.div>
        </m.div>
      </section>

      <div className="space-y-16 pt-6 pb-20 sm:space-y-20">
        <RecentRow />
        <CollectionRow collection={starterCollection} />
        <MoodSection />
        <GenreBrowser />
        <CollectionRow collection={shortFilms} />
        <CollectionRow collection={directedByWomen} />
      </div>
    </>
  )
}
