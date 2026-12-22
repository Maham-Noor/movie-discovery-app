import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AppRoutes } from './AppRoutes'

function renderAt(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  )
}

describe('AppRoutes', () => {
  it('shows the home page at the root path', () => {
    renderAt('/')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/find a film/i)
  })

  it('offers a way home from an unknown address', async () => {
    renderAt('/no-such-page')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/doesn’t exist/i)

    await userEvent.click(screen.getByRole('link', { name: /home page/i }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/find a film/i)
  })
})
