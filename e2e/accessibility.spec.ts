import { AxeBuilder } from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { isApi, mockApi, thirdMan } from './mockApi'

// Without movement, nothing is half faded when colours are measured.
test.use({ contextOptions: { reducedMotion: 'reduce' } })

async function expectNoViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
    .analyze()
  const summary = violations.map(({ id, help, nodes }) => ({
    id,
    help,
    where: nodes.map((node) => `${node.target.join(' ')} | ${node.failureSummary}`),
  }))
  expect(summary).toEqual([])
}

const pages = {
  home: '/',
  discover: '/discover',
  'search results': '/discover?q=third',
  'no results': '/discover?q=zzz',
  film: `/movie/${thirdMan.id}`,
  'ask AI': '/ask',
  'sign in': '/login',
  register: '/register',
  'reset password': '/reset-password',
  'not found': '/no-such-page',
}

for (const [name, path] of Object.entries(pages)) {
  test(`${name} page has no axe violations`, async ({ page }) => {
    await mockApi(page)
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    // Rows load as they come near, so visit the whole page first.
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 500) {
        window.scrollTo(0, y)
        await new Promise((resolve) => setTimeout(resolve, 60))
      }
      window.scrollTo(0, 0)
    })
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(800)
    await expectNoViolations(page)
  })
}

test('AI suggestions have no axe violations', async ({ page }) => {
  await mockApi(page)
  await page.goto('/ask')
  await page.getByRole('button', { name: 'Something funny but a bit sad' }).click()
  await expect(page.getByRole('list', { name: 'Suggested films' })).toBeVisible()
  await page.waitForTimeout(800)
  await expectNoViolations(page)
})

test('loading states have no axe violations', async ({ page }) => {
  await page.route(isApi, () => {})
  await page.goto('/ask')
  await page.getByRole('button', { name: 'Something funny but a bit sad' }).click()
  await expect(page.getByText(/this can take a few seconds/i)).toBeVisible()
  await expectNoViolations(page)
})

test('errors have no axe violations', async ({ page }) => {
  await page.route(isApi, (route) =>
    route.fulfill({ status: 503, json: { error: { code: 'unavailable' } } }),
  )
  await page.goto(`/movie/${thirdMan.id}`)
  await expect(page.getByRole('alert')).toBeVisible()
  await expectNoViolations(page)
})

test('form errors have no axe violations', async ({ page }) => {
  await page.goto('/register')
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.locator('[aria-invalid=true]').first()).toBeVisible()
  await expectNoViolations(page)
})

test('the phone menu has no axe violations', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Wide screens show the links instead')
  await mockApi(page)
  await page.goto('/')
  await page.getByRole('button', { name: 'Open menu' }).click()
  await expect(page.getByRole('dialog', { name: 'Menu' })).toBeVisible()
  await page.waitForTimeout(800)
  await expectNoViolations(page)
})
