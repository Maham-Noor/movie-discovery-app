import { Link } from 'react-router-dom'
import { buttonStyles } from '@/components/common/buttonStyles'
import { usePageTitle } from '@/hooks/usePageTitle'
import { paths } from '@/routes/paths'

export function NotFoundPage() {
  usePageTitle('Page not found')

  return (
    <div className="container-page flex min-h-[80dvh] flex-col items-start justify-center gap-6 pt-32 pb-20">
      <h1 className="max-w-[12ch] type-display">This page doesn’t exist</h1>
      <p className="text-lg text-muted">The link may be old, or the address may have a typo.</p>
      <Link to={paths.home} className={buttonStyles('primary', 'lg')}>
        Go to the home page
      </Link>
    </div>
  )
}
