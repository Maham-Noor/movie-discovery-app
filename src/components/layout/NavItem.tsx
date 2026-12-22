import * as m from 'motion/react-m'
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
          {isActive && (
            // Sharing a layoutId makes the marker slide between links.
            <m.span
              layoutId="nav-marker"
              className="absolute inset-x-3.5 bottom-1.5 h-0.5 bg-accent"
              transition={{ type: 'spring', stiffness: 420, damping: 36 }}
            />
          )}
        </>
      )}
    </NavLink>
  )
}
