import { useState } from 'react'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { FormError } from '@/components/auth/FormError'
import { Button } from '@/components/common/Button'
import { TextField } from '@/components/common/TextField'
import { TextLink } from '@/components/common/TextLink'
import { useForm } from '@/hooks/useForm'
import { usePageTitle } from '@/hooks/usePageTitle'
import { paths } from '@/routes/paths'
import { auth } from '@/services/auth/auth'
import { checkEmail } from '@/utils/validateAccount'

export function ResetPasswordPage() {
  usePageTitle('Reset password')
  const [sentTo, setSentTo] = useState('')
  const { field, handleSubmit, isSending, error } = useForm({
    initial: { email: '' },
    checks: { email: checkEmail },
    onSubmit: async ({ email }) => {
      await auth.sendPasswordReset(email.trim())
      setSentTo(email.trim())
    },
  })

  return (
    <AuthLayout
      title="Reset password"
      intro="Enter your email and we’ll send you a link to choose a new password."
    >
      <form noValidate onSubmit={handleSubmit} className="space-y-6">
        <TextField label="Email" type="email" autoComplete="email" {...field('email')} />
        <FormError error={error} />
        <Button type="submit" size="lg" isLoading={isSending} className="w-full">
          Send link
        </Button>
        {/* Always present, so screen readers notice when the text appears. */}
        <p role="status" className="text-muted empty:hidden">
          {sentTo &&
            `If ${sentTo} has an account, a link is on its way. Check your spam folder too.`}
        </p>
        <p>
          <TextLink to={paths.login}>Back to sign in</TextLink>
        </p>
      </form>
    </AuthLayout>
  )
}
