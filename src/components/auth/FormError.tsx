import { authErrorMessage } from '@/utils/authErrorMessage'

/** Why a form could not be sent. Announced by screen readers at once. */
export function FormError({ error }: { error: unknown }) {
  if (!error) return null
  return (
    <p role="alert" className="rounded-control border border-danger px-4 py-3 text-danger">
      {authErrorMessage(error)}
    </p>
  )
}
