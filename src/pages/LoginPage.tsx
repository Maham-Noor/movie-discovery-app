import { useLocation } from 'react-router-dom'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { CredentialsForm } from '@/components/auth/CredentialsForm'
import { TextLink } from '@/components/common/TextLink'
import { usePageTitle } from '@/hooks/usePageTitle'
import { paths } from '@/routes/paths'
import { useSession } from '@/viewmodels/useSession'

export function LoginPage() {
  usePageTitle('Sign in')
  const { signIn } = useSession()
  // Passed along, so the visitor still ends up where they were going.
  const state = useLocation().state as { reason?: string } | null

  return (
    <AuthLayout
      title="Sign in"
      intro={
        <>
          {state?.reason === 'favourites' && 'Favourites are saved to your account. '}
          New here?{' '}
          <TextLink to={paths.register} state={state}>
            Create an account
          </TextLink>
        </>
      }
    >
      <CredentialsForm submitLabel="Sign in" onSubmit={signIn}>
        <p>
          <TextLink to={paths.resetPassword}>Forgot your password?</TextLink>
        </p>
      </CredentialsForm>
    </AuthLayout>
  )
}
