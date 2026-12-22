import { lazy } from 'react'
import { Route, Routes } from 'react-router-dom'
import { Layout } from '@/components/layout/Layout'
import { DiscoverPage } from '@/pages/DiscoverPage'
import { HomePage } from '@/pages/HomePage'
import { MoviePage } from '@/pages/MoviePage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { PlaceholderPage } from '@/pages/PlaceholderPage'
import { paths } from './paths'

// Vite replaces DEV with `false` in production, so this page is never shipped.
const DesignSystemPage = import.meta.env.DEV
  ? lazy(() =>
      import('@/pages/DesignSystemPage').then((page) => ({ default: page.DesignSystemPage })),
    )
  : null

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path={paths.home} element={<HomePage />} />
        <Route path={paths.discover} element={<DiscoverPage />} />
        <Route path={paths.movie(':id')} element={<MoviePage />} />
        <Route path={paths.favourites} element={<PlaceholderPage title="Favourites" />} />
        <Route path={paths.login} element={<PlaceholderPage title="Sign in" />} />
        <Route path={paths.register} element={<PlaceholderPage title="Create account" />} />
        <Route path={paths.account} element={<PlaceholderPage title="Account" />} />
        {DesignSystemPage && <Route path="/design" element={<DesignSystemPage />} />}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
