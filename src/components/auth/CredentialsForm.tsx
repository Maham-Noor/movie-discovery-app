import type { ReactNode } from 'react'
import { Button } from '@/components/common/Button'
import { TextField } from '@/components/common/TextField'
import { useForm } from '@/hooks/useForm'
import type { Credentials } from '@/models/user'
import {
  checkEmail,
  checkNewPassword,
  checkPassword,
  MIN_PASSWORD_LENGTH,
} from '@/utils/validateAccount'
import { FormError } from './FormError'

interface CredentialsFormProps {
  /** A new account needs a stronger check and a hint for the password. */
  isNewAccount?: boolean
  submitLabel: string
  onSubmit: (credentials: Credentials) => Promise<void>
  children?: ReactNode
}

/** Email and password, used for both signing in and creating an account. */
export function CredentialsForm({
  isNewAccount = false,
  submitLabel,
  onSubmit,
  children,
}: CredentialsFormProps) {
  const { field, handleSubmit, isSending, error } = useForm({
    initial: { email: '', password: '' },
    checks: { email: checkEmail, password: isNewAccount ? checkNewPassword : checkPassword },
    onSubmit: ({ email, password }) => onSubmit({ email: email.trim(), password }),
  })

  return (
    // noValidate: our own messages replace the browser's pop-ups.
    <form noValidate onSubmit={handleSubmit} className="space-y-6">
      <TextField label="Email" type="email" autoComplete="email" {...field('email')} />
      <TextField
        label="Password"
        type="password"
        autoComplete={isNewAccount ? 'new-password' : 'current-password'}
        hint={isNewAccount ? `At least ${MIN_PASSWORD_LENGTH} characters.` : undefined}
        {...field('password')}
      />
      <FormError error={error} />
      <Button type="submit" size="lg" isLoading={isSending} className="w-full">
        {submitLabel}
      </Button>
      {children}
    </form>
  )
}
