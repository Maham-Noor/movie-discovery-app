import { Link } from 'react-router-dom'
import { paths } from '@/routes/paths'
import { APP_NAME } from './navigation'

export function Wordmark({ onClick }: { onClick?: () => void }) {
  return (
    <Link
      to={paths.home}
      onClick={onClick}
      className="group inline-flex min-h-11 items-center gap-2.5 text-xl font-bold [font-stretch:72%]"
    >
      <svg
        aria-hidden
        viewBox="0 0 12 14"
        className="h-3.5 fill-accent transition-transform duration-300 ease-out-soft group-hover:translate-x-0.5"
      >
        <path d="M0 0v14l12-7z" />
      </svg>
      {APP_NAME}
    </Link>
  )
}
