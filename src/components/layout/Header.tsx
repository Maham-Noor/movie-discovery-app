import { Menu } from 'lucide-react'
import * as m from 'motion/react-m'
import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { buttonStyles } from '@/components/common/buttonStyles'
import { useHasScrolled } from '@/hooks/useHasScrolled'
import { paths } from '@/routes/paths'
import { cn } from '@/utils/cn'
import { MobileMenu } from './MobileMenu'
import { mainLinks } from './navigation'
import { NavItem } from './NavItem'
import { Wordmark } from './Wordmark'

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const closeMenu = useCallback(() => setIsMenuOpen(false), [])
  const hasScrolled = useHasScrolled()

  return (
    // layoutRoot: the header is fixed, so its marker must ignore page scroll.
    <m.header
      layoutRoot
      className={cn(
        'fixed inset-x-0 top-0 z-40 border-b transition-colors duration-300',
        hasScrolled ? 'border-line bg-canvas/95' : 'border-transparent',
      )}
    >
      <div className="container-page flex h-16 items-center gap-8 md:h-20">
        <Wordmark />
        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex">
            {mainLinks.map((link) => (
              <li key={link.to}>
                <NavItem {...link} />
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto hidden md:block">
          <Link to={paths.login} className={buttonStyles('secondary')}>
            Sign in
          </Link>
        </div>
        <button
          type="button"
          onClick={() => setIsMenuOpen(true)}
          aria-label="Open menu"
          aria-haspopup="dialog"
          className="-mr-2.5 ml-auto grid size-11 place-items-center rounded-control hover:bg-raised md:hidden"
        >
          <Menu aria-hidden className="size-5" />
        </button>
      </div>
      <MobileMenu isOpen={isMenuOpen} onClose={closeMenu} />
    </m.header>
  )
}
