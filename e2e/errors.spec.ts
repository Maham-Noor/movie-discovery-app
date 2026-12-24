import { expect, test, type Page } from '@playwright/test'
import { isApi, mockApi, thirdMan } from './mockApi'

/**
 * Collects what is sent to Sentry, by reading each request as it leaves.
 * page.route() doesn't see these: they carry on even when the page closes.
 */
function collectReports(page: Page) {
  const reports: string[] = []
  page.on('request', (request) => {
    if (request.url().startsWith('https://errors.example.test/')) {
      reports.push(request.postDataBuffer()?.toString() ?? '')
    }
  })
  return reports
}

test('reports a crashed page once, without the search', async ({ page }) => {
  const reports = collectReports(page)
  // An answer the page doesn't expect makes it crash.
  await page.route(isApi, (route) => route.fulfill({ json: { movies: 'wrong', total: 1 } }))
  await page.goto('/discover?q=private+words')

  await expect(page.getByRole('heading', { name: 'This page stopped working' })).toBeVisible()
  await expect.poll(() => reports.length).toBe(1)
  expect(reports[0]).toContain('TypeError')
  expect(reports[0]).toContain('/discover')
  expect(reports[0]).toContain('"handled":false')
  expect(reports[0]).not.toContain('private')
})

test('reports a server that is not working', async ({ page }) => {
  const reports = collectReports(page)
  await page.route(isApi, (route) =>
    route.fulfill({ status: 502, json: { error: { code: 'unavailable' } } }),
  )
  await page.goto(`/movie/${thirdMan.id}`)
  await expect(page.getByRole('alert')).toBeVisible()
  await expect.poll(() => reports.length).toBe(1)
  expect(reports[0]).toContain('/api/movie')
})

test('downloads nothing extra on a normal visit', async ({ page }) => {
  await mockApi(page)
  const files: string[] = []
  page.on('request', (request) => files.push(request.url()))
  await page.goto('/')
  await expect(page.getByRole('list', { name: 'A good place to start' })).toBeVisible()
  // Later than the moment when other pages are downloaded ahead of time.
  await page.waitForTimeout(5000)
  expect(files.filter((url) => /sentry|errors\.example/.test(url))).toEqual([])
})
