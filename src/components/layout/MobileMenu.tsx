import { X } from 'lucide-react'
import * as m from 'motion/react-m'
import { useEffect, useRef } from 'react'
import { NavLink } from 'react-router-dom'
import { buttonStyles } from '@/components/common/buttonStyles'
import { paths } from '@/routes/paths'
import { cn } from '@/utils/cn'
import { riseIn, staggerChildren } from '@/utils/motion'
import { useSession } from '@/viewmodels/useSession'
import { mainLinks } from './navigation'
import { Wordmark } from './Wordmark'

interface MobileMenuProps {
  isOpen: boolean
  onClose: () => void
}

/**
 * Full-screen menu for small screens. The native <dialog> keeps focus inside,
 * closes on Escape and returns focus to the button that opened it.
 */
export function MobileMenu({ isOpen, onClose }: MobileMenuProps) {
  const { session } = useSession()
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (isOpen && !dialog?.open) dialog?.showModal()
    if (!isOpen && dialog?.open) dialog.close()
  }, [isOpen])

  // Rotating a tablet can reach the desktop layout, where the menu is not used.
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 48rem)')
    desktop.addEventListener('change', onClose)
    return () => desktop.removeEventListener('change', onClose)
  }, [onClose])

  return (
    <dialog
      ref={dialogRef}
      aria-label="Menu"
      onClose={onClose}
      className={cn(
        'm-0 h-dvh max-h-none w-full max-w-none flex-col bg-canvas text-ink open:flex',
        'opacity-0 transition-all transition-discrete duration-300 open:opacity-100 starting:open:opacity-0',
      )}
    >
      <div aria-hidden className="absolute inset-0 -z-10 projector-light" />
      <div className="container-page flex h-16 shrink-0 items-center justify-between">
        <Wordmark onClick={onClose} />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="-mr-2.5 grid size-11 place-items-center rounded-control hover:bg-raised"
        >
          <X aria-hidden className="size-5" />
        </button>
      </div>
      <m.nav
        aria-label="Main"
        className="container-page flex grow flex-col justify-end gap-10 pt-6 pb-10"
        variants={staggerChildren}
        initial="hidden"
        animate={isOpen ? 'visible' : 'hidden'}
      >
        <ul className="space-y-1">
          {mainLinks.map(({ to, label }) => (
            <m.li key={to} variants={riseIn}>
              <NavLink
                to={to}
                end
                onClick={onClose}
                className={({ isActive }) =>
                  cn('inline-block py-2 type-display', isActive ? 'text-accent' : 'text-ink')
                }
              >
                {label}
              </NavLink>
            </m.li>
          ))}
        </ul>
        <m.div variants={riseIn} className="grid grid-cols-2 gap-3">
          {session.status === 'signedIn' ? (
            <NavLink
              to={paths.account}
              onClick={onClose}
              className={cn(buttonStyles('secondary', 'lg'), 'col-span-2')}
            >
              Account
            </NavLink>
          ) : (
            <>
              <NavLink
                to={paths.login}
                onClick={onClose}
                className={buttonStyles('secondary', 'lg')}
              >
                Sign in
              </NavLink>
              <NavLink
                to={paths.register}
                onClick={onClose}
                className={buttonStyles('primary', 'lg')}
              >
                Create account
              </NavLink>
            </>
          )}
        </m.div>
      </m.nav>
    </dialog>
  )
}
