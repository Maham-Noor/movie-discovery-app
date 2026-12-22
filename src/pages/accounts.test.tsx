import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { App } from '@/App'
import { fakeFirebase } from '@/test/fakeFirebaseAuth'

const ada = { email: 'ada@example.com', password: 'correct horse' }

function open(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
  return userEvent.setup()
}

const heading = (name: string) => screen.findByRole('heading', { level: 1, name })
const main = () => within(screen.getByRole('main'))
const headerLink = (name: string) =>
  within(screen.getByRole('banner')).findByRole('link', { name })

async function fillIn(
  user: ReturnType<typeof userEvent.setup>,
  { email, password }: typeof ada,
  button: string,
) {
  if (email) await user.type(main().getByLabelText('Email'), email)
  if (password) await user.type(main().getByLabelText('Password'), password)
  await user.click(main().getByRole('button', { name: button }))
}

describe('Signing in', () => {
  it('returns to the protected page the visitor asked for', async () => {
    fakeFirebase.addAccount(ada)
    const user = open('/favourites')
    await heading('Sign in')

    await fillIn(user, { ...ada, email: ` ${ada.email} ` }, 'Sign in')
    expect(await heading('Favourites')).toBeInTheDocument()
    expect(await headerLink('Account')).toHaveAttribute('href', '/account')
  })

  it('still returns there after switching to creating an account', async () => {
    const user = open('/account')
    await heading('Sign in')
    await user.click(main().getByRole('link', { name: 'Create an account' }))

    await fillIn(user, ada, 'Create account')
    expect(await heading('Account')).toBeInTheDocument()
    expect(screen.getByText(ada.email)).toBeInTheDocument()
  })

  it('gives the same answer for a wrong password and an unknown email', async () => {
    fakeFirebase.addAccount(ada)
    const user = open('/login')
    await fillIn(user, { ...ada, password: 'wrong' }, 'Sign in')
    const wrongPassword = (await screen.findByRole('alert')).textContent

    await user.clear(main().getByLabelText('Email'))
    await fillIn(user, { email: 'nobody@example.com', password: '' }, 'Sign in')
    expect((await screen.findByRole('alert')).textContent).toBe(wrongPassword)
  })

  it.each([
    ['auth/network-request-failed', /check your connection/i],
    ['auth/too-many-requests', /wait a few minutes/i],
    ['auth/user-disabled', /turned off/i],
    ['auth/something-new', /something went wrong/i],
  ])('explains %s', async (code, message) => {
    const user = open('/login')
    fakeFirebase.failNextWith(code)
    await fillIn(user, ada, 'Sign in')
    expect(await screen.findByRole('alert')).toHaveTextContent(message)
  })

  it('says so when accounts are not set up, and still shows films', async () => {
    vi.stubEnv('VITE_FIREBASE_API_KEY', '')
    const user = open('/login')
    expect(await headerLink('Sign in')).toBeInTheDocument()
    await fillIn(user, ada, 'Sign in')
    expect(await screen.findByRole('alert')).toHaveTextContent(/aren’t set up/i)
  })
})

describe('Creating an account', () => {
  it('points at the first field to fix, then clears the message once fixed', async () => {
    const user = open('/register')
    await fillIn(user, { email: 'ada', password: 'short' }, 'Create account')

    const email = main().getByLabelText('Email')
    expect(email).toHaveFocus()
    expect(email).toBeInvalid()
    expect(email).toHaveAccessibleDescription(/name@example.com/)
    expect(main().getByLabelText('Password')).toHaveAccessibleDescription(/at least 8/i)

    await user.type(email, '@example.com')
    expect(email).toBeValid()
    expect(email).not.toHaveAccessibleDescription()
  })

  it('says when the email is already used', async () => {
    fakeFirebase.addAccount(ada)
    const user = open('/register')
    await fillIn(user, ada, 'Create account')
    expect(await screen.findByRole('alert')).toHaveTextContent(/already an account/i)
  })

  it('can show the password', async () => {
    const user = open('/register')
    const password = main().getByLabelText('Password')
    expect(password).toHaveAttribute('type', 'password')
    await user.click(main().getByRole('button', { name: 'Show password' }))
    expect(password).toHaveAttribute('type', 'text')
  })
})

describe('Resetting a password', () => {
  it.each([ada.email, 'nobody@example.com'])('never reveals whether %s exists', async (email) => {
    fakeFirebase.addAccount(ada)
    const user = open('/reset-password')
    await fillIn(user, { email, password: '' }, 'Send link')
    expect(await main().findByText(new RegExp(`If ${email} has an account`))).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})

describe('A signed-in visitor', () => {
  it('goes straight to a protected page', async () => {
    fakeFirebase.startSignedIn()
    open('/favourites')
    expect(screen.getByText(/checking your account/i)).toBeInTheDocument()
    expect(await heading('Favourites')).toBeInTheDocument()
  })

  it('has no use for the sign-in page', async () => {
    fakeFirebase.startSignedIn()
    open('/login')
    expect(await heading('Find a film worth your evening')).toBeInTheDocument()
  })

  it('can sign out', async () => {
    fakeFirebase.startSignedIn()
    const user = open('/account')
    await user.click(await main().findByRole('button', { name: 'Sign out' }))
    expect(await heading('Sign in')).toBeInTheDocument()
    expect(await headerLink('Sign in')).toBeInTheDocument()
  })
})
