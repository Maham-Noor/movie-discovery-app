import { lazy } from 'react'
import { Route, Routes } from 'react-router-dom'
import { HomePage } from '@/pages/HomePage'
import { NotFoundPage } from '@/pages/NotFoundPage'

// Vite replaces DEV with `false` in production, so this page is never shipped.
const DesignSystemPage = import.meta.env.DEV
  ? lazy(() =>
      import('@/pages/DesignSystemPage').then((page) => ({ default: page.DesignSystemPage })),
    )
  : null

export function AppRoutes() {
  return (
    <Routes>
      <Route index element={<HomePage />} />
      {DesignSystemPage && <Route path="design" element={<DesignSystemPage />} />}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
