import { usePageTitle } from '@/hooks/usePageTitle'

/** Holds an address until its feature is built. Remove when the last one is. */
export function PlaceholderPage({ title }: { title: string }) {
  usePageTitle(title)

  return (
    <div className="container-page flex min-h-[80dvh] flex-col justify-end gap-5 pt-32 pb-20">
      <h1 className="type-display">{title}</h1>
      <p className="text-lg text-muted">This page is still being built.</p>
    </div>
  )
}
