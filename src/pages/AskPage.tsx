import { Assistant } from '@/components/ask/Assistant'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useSession } from '@/viewmodels/useSession'

export function AskPage() {
  usePageTitle('Ask AI')
  const { session } = useSession()
  const userId = session.status === 'signedIn' ? session.user.id : null

  return (
    <div className="container-page min-h-[80dvh] pt-32 pb-24 md:pt-40">
      <h1 className="max-w-[14ch] type-display">What are you in the mood for?</h1>
      {/* A new key clears the conversation when someone signs in or out. */}
      <Assistant key={userId} userId={userId} />
    </div>
  )
}
