import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from '@/App'
import type { MovieSummary } from '@/models/movie'
import { fakeFirebase } from '@/test/fakeFirebaseAuth'
import { fakeFavourites } from '@/test/fakeFirestoreFavourites'
import { thirdMan } from '@/test/fixtures'

const ada = 'ada@example.com'
const film = (id: string, title: string): MovieSummary => ({
  id,
  title,
  year: 1999,
  posterUrl: null,
  rating: 8,
  genres: ['Drama'],
})
const alien = film('tt0078748', 'Alien')
const moonlight = film('tt4975722', 'Moonlight')

beforeEach(() => {
  vi.mocked(fetch).mockImplementation(async (input) =>
    Response.json(String(input).startsWith('/api/movie?') ? thirdMan : [alien, moonlight]),
  )
})

function open(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
  return userEvent.setup()
}

const heart = (name: RegExp) => screen.findByRole('button', { name })
const savedTitles = (user = ada) => fakeFavourites.of(user).map((movie) => movie.title)
const list = async () =>
  within(await screen.findByRole('list', { name: 'Favourites' }))
    .queryAllByRole('heading')
    .map((heading) => heading.textContent)

describe('Without an account', () => {
  it('asks to sign in and then returns to the film', async () => {
    fakeFirebase.addAccount({ email: ada, password: 'correct horse' })
    const user = open(`/movie/${thirdMan.id}`)
    await user.click(await heart(/^add to favourites/i))

    expect(await screen.findByText(/saved to your account/i)).toBeInTheDocument()
    await user.type(screen.getByLabelText('Email'), ada)
    await user.type(screen.getByLabelText('Password'), 'correct horse')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByRole('heading', { level: 1, name: thirdMan.title })).toBeVisible()
    await user.click(await heart(/^add to favourites/i))
    expect(await heart(/^remove from favourites/i)).toBeInTheDocument()
    await waitFor(() => expect(savedTitles()).toEqual([thirdMan.title]))
  })
})

describe('Before the app knows who is signed in', () => {
  it('keeps the tap and saves the film once it does', async () => {
    fakeFirebase.startSignedIn(ada)
    const release = fakeFirebase.holdSession()
    const user = open(`/movie/${thirdMan.id}`)
    await user.click(await heart(/^add to favourites/i))
    expect(screen.getByRole('heading', { level: 1, name: thirdMan.title })).toBeInTheDocument()

    await act(async () => release())
    expect(await heart(/^remove from favourites/i)).toBeInTheDocument()
    await waitFor(() => expect(savedTitles()).toEqual([thirdMan.title]))
  })

  it('keeps the tap and asks visitors without an account to sign in', async () => {
    const release = fakeFirebase.holdSession()
    const user = open(`/movie/${thirdMan.id}`)
    await user.click(await heart(/^add to favourites/i))
    expect(screen.queryByText(/saved to your account/i)).not.toBeInTheDocument()

    await act(async () => release())
    expect(await screen.findByText(/saved to your account/i)).toBeInTheDocument()
  })
})

describe('With an account', () => {
  beforeEach(() => fakeFirebase.startSignedIn(ada))

  it('saves a film from its card and lists it, newest first', async () => {
    fakeFavourites.set(ada, [moonlight])
    const user = open('/discover')
    await heart(/remove moonlight/i)
    await user.click(await heart(/add alien/i))
    expect(await heart(/remove alien/i)).toBeInTheDocument()

    const menu = screen.getByRole('navigation', { name: 'Main' })
    await user.click(within(menu).getByRole('link', { name: 'Favourites' }))
    expect(await list()).toEqual(['Alien', 'Moonlight'])
    expect(screen.getByText('2 films')).toBeInTheDocument()
  })

  it('removes a film, keeps keyboard focus on the page, and can undo', async () => {
    fakeFavourites.set(ada, [alien, moonlight])
    const user = open('/favourites')
    await user.click(await heart(/remove alien/i))

    await waitFor(async () => expect(await list()).toEqual(['Moonlight']))
    await waitFor(() => expect(savedTitles()).toEqual(['Moonlight']))
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveFocus())

    await user.click(screen.getByRole('button', { name: 'Undo' }))
    expect(await list()).toEqual(['Alien', 'Moonlight'])
    await waitFor(() => expect(savedTitles()).toEqual(['Alien', 'Moonlight']))
  })

  it('puts things back and says so when saving fails', async () => {
    const user = open('/discover')
    const button = await heart(/add alien/i)
    await screen.findAllByRole('link', { name: 'Account' })
    fakeFavourites.failNextWith('unavailable')
    await user.click(button)

    expect(await screen.findByText(/couldn’t save alien/i)).toBeInTheDocument()
    expect(await heart(/add alien/i)).toBeInTheDocument()
    expect(savedTitles()).toEqual([])
  })

  it('saves the last of several quick taps', async () => {
    const user = open('/discover')
    await screen.findAllByRole('link', { name: 'Account' })
    for (const name of [/add alien/i, /remove alien/i, /add alien/i]) {
      await user.click(await heart(name))
    }
    await waitFor(() => expect(savedTitles()).toEqual(['Alien']))
    expect(await heart(/remove alien/i)).toBeInTheDocument()
  })

  it('invites the visitor to find a film when the list is empty', async () => {
    open('/favourites')
    expect(await screen.findByRole('link', { name: 'Find a film' })).toHaveAttribute(
      'href',
      '/discover',
    )
  })

  it.each([
    ['unavailable', /check your connection/i],
    ['permission-denied', /aren’t set up/i],
  ])('explains %s and can try again', async (code, message) => {
    fakeFavourites.set(ada, [alien])
    fakeFavourites.failNextWith(code)
    const user = open('/favourites')
    expect(await screen.findByRole('alert')).toHaveTextContent(message)

    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await list()).toEqual(['Alien'])
  })

  it('never shows one user the films of another', async () => {
    fakeFavourites.set(ada, [alien])
    fakeFavourites.set('eve@example.com', [moonlight])
    fakeFirebase.addAccount({ email: 'eve@example.com', password: 'eves password' })
    const user = open('/favourites')
    expect(await list()).toEqual(['Alien'])

    const { signOut, signIn } = await import('@/services/auth/firebaseAuth')
    await act(() => signOut())
    await screen.findByRole('heading', { level: 1, name: 'Sign in' })
    await act(async () => {
      await signIn({ email: 'eve@example.com', password: 'eves password' })
    })
    expect(await list()).toEqual(['Moonlight'])
    expect(user).toBeDefined()
  })
})

describe('Notices', () => {
  it('disappear by themselves', async () => {
    fakeFirebase.startSignedIn(ada)
    fakeFavourites.set(ada, [alien])
    const user = open('/favourites')
    const button = await heart(/remove alien/i)
    vi.useFakeTimers({ shouldAdvanceTime: true, advanceTimeDelta: 200 })
    try {
      await user.click(button)
      expect(screen.getByText('Removed Alien')).toBeInTheDocument()
      await waitFor(() => expect(screen.queryByText('Removed Alien')).not.toBeInTheDocument(), {
        timeout: 15_000,
      })
    } finally {
      vi.useRealTimers()
    }
  })
})
