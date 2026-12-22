import { Link } from 'react-router-dom'
import { buttonStyles } from '@/components/common/buttonStyles'

export function NotFoundPage() {
  return (
    <main className="container-page flex min-h-dvh flex-col items-start justify-center gap-6 py-24">
      <h1 className="max-w-[12ch] type-display">This page doesn’t exist</h1>
      <p className="text-lg text-muted">The link may be old, or the address may have a typo.</p>
      <Link to="/" className={buttonStyles('primary', 'lg')}>
        Go to the home page
      </Link>
    </main>
  )
}
