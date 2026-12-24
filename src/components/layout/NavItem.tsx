import { NavLink } from 'react-router-dom'
import { cn } from '@/utils/cn'

/** Desktop navigation link. NavLink adds aria-current="page" when active. */
export function NavItem({ to, label }: { to: string; label: string }) {
  return (
    <NavLink
      to={to}
      end
      className={({ isActive }) =>
        cn(
          'relative inline-flex h-11 items-center px-3.5 text-sm font-medium transition-colors',
          isActive ? 'text-ink' : 'text-muted hover:text-ink',
        )
      }
    >
      {({ isActive }) => (
        <>
          {label}
          <span
            aria-hidden
            className={cn(
              'absolute inset-x-3.5 bottom-1.5 h-0.5 origin-left bg-accent transition-transform duration-500 ease-out-soft',
              !isActive && 'scale-x-0',
            )}
          />
        </>
      )}
    </NavLink>
  )
}
