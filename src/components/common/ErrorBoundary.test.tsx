import { render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { ErrorBoundary } from './ErrorBoundary'

it('replaces a crashed page with a message and leaves the rest alone', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  const Broken = () => {
    throw new Error('crash')
  }
  render(
    <>
      <p>Header</p>
      <ErrorBoundary>
        <Broken />
      </ErrorBoundary>
    </>,
  )
  expect(screen.getByText('Header')).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: /stopped working/i })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Reload the page' })).toBeInTheDocument()
  vi.restoreAllMocks()
})
