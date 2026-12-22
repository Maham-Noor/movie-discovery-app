import { canRetry, errorMessage } from '@/utils/errorMessage'
import { Button } from './Button'

export function ErrorMessage({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  return (
    <div role="alert" className="rounded-panel border border-line bg-surface p-7 sm:p-9">
      <p className="max-w-prose text-lg">{errorMessage(error)}</p>
      {canRetry(error) && (
        <Button variant="secondary" className="mt-6" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  )
}
