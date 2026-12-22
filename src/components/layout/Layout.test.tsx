import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { App } from '@/App'

function renderAt(path = '/') {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
  return userEvent.setup()
}

// jsdom doesn't apply Tailwind's responsive classes, so the header holds both
// the desktop links and the menu button at once.
const header = () => within(screen.getByRole('banner'))
const menu = () => within(screen.getByRole('dialog', { name: 'Menu' }))

describe('Page changes', () => {
  it('marks the current page, updates the title and moves focus to the content', async () => {
    const user = renderAt()
    expect(document.title).toBe('Movie Discovery')

    await user.click(header().getByRole('link', { name: 'Discover' }))

    expect(screen.getByRole('heading', { level: 1, name: 'Discover' })).toBeInTheDocument()
    expect(header().getByRole('link', { name: 'Discover' })).toHaveAttribute('aria-current', 'page')
    expect(header().getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current')
    expect(document.title).toBe('Discover | Movie Discovery')
    expect(screen.getByRole('main')).toHaveFocus()
  })

  it('leaves focus alone on first load, so Tab reaches the skip link first', async () => {
    const user = renderAt('/discover')
    await user.tab()

    const skipLink = screen.getByRole('link', { name: 'Skip to content' })
    expect(skipLink).toHaveFocus()
    expect(skipLink).toHaveAttribute('href', `#${screen.getByRole('main').id}`)
  })
})

describe('Mobile menu', () => {
  it('opens and closes from its buttons', async () => {
    const user = renderAt()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Open menu' }))
    await user.click(menu().getByRole('button', { name: 'Close menu' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('closes when the logo is chosen, even on the home page', async () => {
    const user = renderAt()
    await user.click(screen.getByRole('button', { name: 'Open menu' }))
    await user.click(menu().getByRole('link', { name: 'Movie Discovery' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('closes after a link is chosen', async () => {
    const user = renderAt()
    await user.click(screen.getByRole('button', { name: 'Open menu' }))
    await user.click(menu().getByRole('link', { name: 'Favourites' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.getByRole('heading', { level: 1, name: 'Favourites' })).toBeInTheDocument()
  })
})
