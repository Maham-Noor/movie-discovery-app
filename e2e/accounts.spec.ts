import { AxeBuilder } from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { francesHa, mockApi } from './mockApi'

test.use({ contextOptions: { reducedMotion: 'reduce' } })

// Runs only against the Firebase emulator, where accounts are made up.
test('creates an account, saves a film and finds it again after signing back in', async ({
  page,
}) => {
  // The development server prepares each page the first time it is opened.
  test.setTimeout(90_000)
  const asked = await mockApi(page)
  const email = `visitor-${Date.now()}@example.com`
  const password = 'a made-up password'

  await page.goto(`/movie/${francesHa.id}`)
  await page.getByRole('button', { name: /^add to favourites/i }).click()
  await page.getByRole('main').getByRole('link', { name: 'Create an account' }).click()
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Create account' }).click()

  // Back where they were, now able to save. The heart fills in before the save
  // has finished, so wait for that before loading another page.
  const saved = page.waitForResponse((response) => response.url().includes(':commit'))
  await expect(page.getByRole('heading', { level: 1, name: francesHa.title })).toBeVisible()
  await page.getByRole('button', { name: /^add to favourites/i }).click()
  await expect(page.getByRole('button', { name: /^remove from favourites/i })).toBeVisible()
  expect((await saved).ok()).toBe(true)

  await page.goto('/favourites')
  await expect(page.getByText('1 film', { exact: true })).toBeVisible()
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])

  // Favourites reach the AI only once the box is ticked.
  await page.goto('/ask')
  const share = page.getByRole('checkbox', { name: /match my taste/i })
  await expect(share).not.toBeChecked()
  await share.check()
  await page.getByRole('textbox').fill('something similar')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('list', { name: 'Suggested films' })).toBeVisible()
  expect(asked[0]?.favourites).toEqual([francesHa.title])

  await page.goto('/account')
  await expect(page.getByRole('heading', { level: 1, name: 'Account' })).toBeVisible()
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
  await page.getByRole('button', { name: 'Sign out' }).click()
  await page.goto('/favourites')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page).toHaveURL('/favourites')
  await expect(page.getByRole('heading', { name: francesHa.title })).toBeVisible()
})
