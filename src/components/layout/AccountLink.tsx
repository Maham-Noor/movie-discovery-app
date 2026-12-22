import { Link } from 'react-router-dom'
import { buttonStyles } from '@/components/common/buttonStyles'
import { paths } from '@/routes/paths'
import { cn } from '@/utils/cn'
import { useSession } from '@/viewmodels/useSession'

/** "Sign in" or "Account". Hidden, but keeps its space, until we know which. */
export function AccountLink() {
  const { status } = useSession().session
  const isSignedIn = status === 'signedIn'

  return (
    <Link
      to={isSignedIn ? paths.account : paths.login}
      className={cn(buttonStyles('secondary'), 'min-w-24', status === 'loading' && 'invisible')}
    >
      {isSignedIn ? 'Account' : 'Sign in'}
    </Link>
  )
}
