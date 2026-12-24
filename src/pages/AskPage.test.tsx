import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from '@/App'
import type { RecommendationRequest } from '@/models/recommendation'
import { fakeFirebase } from '@/test/fakeFirebaseAuth'
import { fakeFavourites } from '@/test/fakeFirestoreFavourites'
import { thirdMan } from '@/test/fixtures'

const ada = 'ada@example.com'
const pick = (id: string, title: string) => ({
  movie: { id, title, year: 1999, posterUrl: null, rating: 8, genres: ['Drama'] },
  runtimeMinutes: 86,
  reason: `Why ${title} fits.`,
})
const failWith = (code: string, status: number) => Response.json({ error: { code } }, { status })

let answers: (() => Response | Promise<Response>)[]
let sent: RecommendationRequest[]

beforeEach(() => {
  answers = [() => Response.json({ picks: [pick('tt0000001', 'Alien'), pick('tt0000002', 'Moonlight')] })]
  sent = []
  vi.mocked(fetch).mockImplementation(async (input, init) => {
    const path = String(input)
    if (path === '/api/recommend') {
      sent.push(JSON.parse(String(init?.body)))
      return (answers.length > 1 ? answers.shift()! : answers[0]!)()
    }
    return Response.json(path.startsWith('/api/movie?') ? thirdMan : [])
  })
})

async function open(path = '/ask') {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
  await screen.findByRole('heading', { level: 1 })
  return userEvent.setup()
}

const field = () => screen.getByRole('textbox')
const films = async () =>
  within(await screen.findByRole('list', { name: 'Suggested films' }))
    .getAllByRole('heading')
    .map((heading) => heading.textContent)

describe('Asking for films', () => {
  it('sends a mood and shows each film with its reason', async () => {
    const user = await open()
    await user.type(field(), 'something funny{Enter}')

    expect(await films()).toEqual(['Alien', 'Moonlight'])
    expect(sent).toEqual([{ request: 'something funny', earlier: [], seen: [], favourites: [] }])
    expect(screen.getByText('Why Alien fits.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Alien' })).toHaveAttribute('href', '/movie/tt0000001')
    expect(within(screen.getByRole('main')).getByRole('status')).toHaveTextContent('2 films suggested')
    expect(field()).toHaveValue('')
  })

  it('does nothing when the box is empty', async () => {
    const user = await open()
    await user.type(field(), '   ')
    await user.click(screen.getByRole('button', { name: 'Suggest films' }))
    expect(sent).toEqual([])
  })

  it('refines with everything asked and suggested before, then starts over', async () => {
    const user = await open()
    await user.type(field(), 'something funny{Enter}')
    await films()
    answers = [() => Response.json({ picks: [pick('tt0000003', 'Airplane!')] })]
    await user.click(screen.getByRole('button', { name: 'Older films' }))

    await waitFor(async () => expect(await films()).toEqual(['Airplane!']))
    expect(sent[1]).toEqual({
      request: 'Older films',
      earlier: ['something funny'],
      seen: ['Alien', 'Moonlight'],
      favourites: [],
    })

    await user.click(screen.getByRole('button', { name: 'Start over' }))
    expect(screen.queryByRole('list', { name: 'Suggested films' })).not.toBeInTheDocument()
    await user.type(field(), 'sad{Enter}')
    await films()
    expect(sent[2]).toMatchObject({ earlier: [], seen: [] })
  })

  it('keeps the suggestions while a film is opened', async () => {
    const user = await open()
    await user.type(field(), 'something funny{Enter}')
    await films()
    await user.click(screen.getByRole('link', { name: 'Alien' }))
    await screen.findByRole('heading', { level: 1, name: thirdMan.title })
    const menu = screen.getByRole('navigation', { name: 'Main' })
    await user.click(within(menu).getByRole('link', { name: 'Ask AI' }))

    expect(await films()).toEqual(['Alien', 'Moonlight'])
    expect(sent).toHaveLength(1)
  })

  it('keeps keyboard focus on the page when buttons disappear', async () => {
    const user = await open()
    await user.click(screen.getByRole('button', { name: 'Something funny but a bit sad' }))
    await films()
    await waitFor(() => expect(screen.getByRole('heading', { level: 2 })).toHaveFocus())

    await user.click(screen.getByRole('button', { name: 'Change these suggestions' }))
    expect(field()).toHaveFocus()
    await user.click(screen.getByRole('button', { name: 'Start over' }))
    expect(field()).toHaveFocus()
  })

  it('says so when no film fits', async () => {
    answers = [() => Response.json({ picks: [] })]
    const user = await open()
    await user.type(field(), 'write code{Enter}')
    expect(await screen.findByText(/no films fit that\. describe/i)).toBeInTheDocument()
  })

  it('explains a failure and can send the same request again', async () => {
    answers = [() => failWith('ai_busy', 503), answers[0]!]
    const user = await open()
    await user.type(field(), 'something funny{Enter}')
    expect(await screen.findByRole('alert')).toHaveTextContent(/busy right now/i)

    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await films()).toEqual(['Alien', 'Moonlight'])
    expect(sent.map(({ request }) => request)).toEqual(['something funny', 'something funny'])
  })

  it('does not offer to repeat a request that can never work', async () => {
    answers = [() => failWith('ai_not_in_region', 403)]
    const user = await open()
    await user.type(field(), 'something funny{Enter}')
    expect(await screen.findByRole('alert')).toHaveTextContent(/in your country/i)
    expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument()
  })

  it('fills in a mood chosen on the home page without sending it', async () => {
    const user = await open('/')
    await user.click(screen.getByRole('link', { name: 'Something funny but a bit sad' }))
    await screen.findByRole('heading', { level: 1, name: /in the mood/i })
    expect(field()).toHaveValue('Something funny but a bit sad')
    expect(sent).toEqual([])
  })
})

describe('Favourites', () => {
  it('offers nothing to share without an account', async () => {
    await open()
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()
  })

  it('shares titles only after the visitor agrees', async () => {
    fakeFirebase.startSignedIn(ada)
    fakeFavourites.set(ada, [thirdMan])
    const user = await open()
    const share = await screen.findByRole('checkbox', { name: /match my taste.*1 favourite/i })
    expect(share).not.toBeChecked()

    await user.type(field(), 'something funny{Enter}')
    await films()
    await user.click(share)
    await user.type(field(), 'sadder{Enter}')
    await waitFor(() => expect(sent).toHaveLength(2))
    expect(sent.map(({ favourites }) => favourites)).toEqual([[], [thirdMan.title]])
  })
})
