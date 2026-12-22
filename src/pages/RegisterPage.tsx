import { useLocation } from 'react-router-dom'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { CredentialsForm } from '@/components/auth/CredentialsForm'
import { TextLink } from '@/components/common/TextLink'
import { usePageTitle } from '@/hooks/usePageTitle'
import { paths } from '@/routes/paths'
import { useSession } from '@/viewmodels/useSession'

export function RegisterPage() {
  usePageTitle('Create account')
  const { register } = useSession()
  const { state } = useLocation()

  return (
    <AuthLayout
      title="Create account"
      intro={
        <>
          Already have one?{' '}
          <TextLink to={paths.login} state={state}>
            Sign in
          </TextLink>
        </>
      }
    >
      <CredentialsForm isNewAccount submitLabel="Create account" onSubmit={register} />
    </AuthLayout>
  )
}
