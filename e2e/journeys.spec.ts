import { expect, test, type Page } from '@playwright/test'
import { charade, francesHa, mockApi, thirdMan } from './mockApi'

const suggested = (page: Page) =>
  page.getByRole('list', { name: 'Suggested films' }).getByRole('heading')

test('finds a film by title and opens it', async ({ page }) => {
  await mockApi(page)
  await page.goto('/')
  await page.getByRole('searchbox', { name: 'Film title' }).fill('third')
  await page.keyboard.press('Enter')

  await expect(page).toHaveURL('/discover?q=third')
  await expect(page.getByRole('heading', { name: '1 film matches “third”' })).toBeVisible()
  await page.getByRole('link', { name: /the third man/i }).click()

  await expect(page).toHaveURL(`/movie/${thirdMan.id}`)
  await expect(page.getByRole('heading', { level: 1, name: thirdMan.title })).toBeVisible()
  await expect(page).toHaveTitle('The Third Man | Movie Discovery')

  await page.goBack()
  await expect(page.getByRole('searchbox')).toHaveValue('third')
})

test('gets AI suggestions, refines them, and keeps them after opening a film', async ({ page }) => {
  const asked = await mockApi(page)
  await page.goto('/')
  await page.getByRole('link', { name: 'Something funny but a bit sad' }).click()
  await page.getByRole('button', { name: 'Suggest films' }).click()
  await expect(suggested(page)).toHaveText([francesHa.title, thirdMan.title])
  await expect(page.getByRole('heading', { level: 2 })).toBeInViewport()

  await page.getByRole('button', { name: 'Older films' }).click()
  await expect(suggested(page)).toHaveText([charade.title])
  expect(asked[1]).toEqual({
    request: 'Older films',
    earlier: ['Something funny but a bit sad'],
    seen: [francesHa.title, thirdMan.title],
    favourites: [],
  })

  await page.getByRole('link', { name: charade.title }).click()
  await expect(page.getByRole('heading', { level: 1, name: charade.title })).toBeVisible()
  await page.goBack()
  await expect(suggested(page)).toHaveText([charade.title])
  expect(asked).toHaveLength(2)
})

test('works with the keyboard alone', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Phones have no Tab key')
  await mockApi(page)
  await page.goto('/ask')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused()
  await page.keyboard.press('Enter')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('textbox')).toBeFocused()
  await page.keyboard.type('something gentle')
  await page.keyboard.press('Enter')
  await expect(suggested(page)).toHaveCount(2)
})

test('opens the phone menu, keeps focus inside and closes with Escape', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'Wide screens show the links instead')
  await mockApi(page)
  await page.goto('/')
  const opener = page.getByRole('button', { name: 'Open menu' })
  await opener.click()
  const menu = page.getByRole('dialog', { name: 'Menu' })
  await expect(menu).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(menu).toBeHidden()
  await expect(opener).toBeFocused()

  await opener.click()
  await menu.getByRole('link', { name: 'Discover', exact: true }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Discover' })).toBeVisible()
})

test('asks for a sign-in before showing favourites', async ({ page }) => {
  await mockApi(page)
  await page.goto('/favourites')
  await expect(page).toHaveURL('/login')
  await expect(page.getByRole('heading', { level: 1, name: 'Sign in' })).toBeVisible()
})

for (const path of ['/', '/discover', '/discover?q=third', `/movie/${thirdMan.id}`, '/ask']) {
  test(`${path} never scrolls sideways`, async ({ page }) => {
    await mockApi(page)
    // 320 px is what a wide screen becomes at 400% zoom.
    await page.setViewportSize({ width: 320, height: 640 })
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    const { content, visible } = await page.evaluate(() => ({
      content: document.documentElement.scrollWidth,
      visible: Math.ceil(document.documentElement.getBoundingClientRect().width),
    }))
    expect(content).toBeLessThanOrEqual(visible)
  })
}
