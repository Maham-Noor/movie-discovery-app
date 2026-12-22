import { useState } from 'react'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { FormError } from '@/components/auth/FormError'
import { Button } from '@/components/common/Button'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useSession } from '@/viewmodels/useSession'

export function AccountPage() {
  usePageTitle('Account')
  const { session, signOut } = useSession()
  const [error, setError] = useState<unknown>(null)
  if (session.status !== 'signedIn') return null

  return (
    <AuthLayout title="Account">
      <dl>
        <dt className="text-sm text-muted">Signed in as</dt>
        <dd className="mt-1 text-xl font-semibold wrap-anywhere">{session.user.email}</dd>
      </dl>
      <div className="mt-8 space-y-6">
        <FormError error={error} />
        <Button variant="secondary" size="lg" onClick={() => signOut().catch(setError)}>
          Sign out
        </Button>
      </div>
    </AuthLayout>
  )
}
