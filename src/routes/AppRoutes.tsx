import { lazy } from 'react'
import { Route, Routes } from 'react-router-dom'
import { Layout } from '@/components/layout/Layout'
import { AccountPage } from '@/pages/AccountPage'
import { DiscoverPage } from '@/pages/DiscoverPage'
import { HomePage } from '@/pages/HomePage'
import { LoginPage } from '@/pages/LoginPage'
import { MoviePage } from '@/pages/MoviePage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { RegisterPage } from '@/pages/RegisterPage'
import { ResetPasswordPage } from '@/pages/ResetPasswordPage'
import { GuestOnly, RequireUser } from './guards'
import { lazyPage } from './lazyPage'
import { paths } from './paths'

// Favourites brings the code for layout animations, which no other page needs.
const AskPage = lazyPage(() => import('@/pages/AskPage').then((page) => page.AskPage))
const FavouritesPage = lazyPage(() =>
  import('@/pages/FavouritesPage').then((page) => page.FavouritesPage),
)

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
        <Route path={paths.ask} element={<AskPage />} />
        <Route path={paths.movie(':id')} element={<MoviePage />} />
        <Route element={<GuestOnly />}>
          <Route path={paths.login} element={<LoginPage />} />
          <Route path={paths.register} element={<RegisterPage />} />
          <Route path={paths.resetPassword} element={<ResetPasswordPage />} />
        </Route>
        <Route element={<RequireUser />}>
          <Route path={paths.favourites} element={<FavouritesPage />} />
          <Route path={paths.account} element={<AccountPage />} />
        </Route>
        {DesignSystemPage && <Route path="/design" element={<DesignSystemPage />} />}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
