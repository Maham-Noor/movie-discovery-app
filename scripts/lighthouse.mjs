// Measures the built site with Lighthouse: npm run lighthouse
// Pass a web address to measure the live site: npm run lighthouse -- https://…
// Runs happen one at a time, because two at once would slow each other down.
import { spawn } from 'node:child_process'
import { mkdirSync, readFileSync } from 'node:fs'
import { preview } from 'vite'

/** Scores vary a little, so RUNS=3 takes the middle one of three. */
const RUNS = Number(process.env.RUNS ?? 1)
const devices = (process.env.DEVICES ?? 'mobile,desktop').split(',')
const pages = { home: '/', film: '/movie/tt0041959', ask: '/ask' }
const outDir = 'lighthouse/reports'
mkdirSync(outDir, { recursive: true })

const live = process.argv[2]
const server = live ? null : await preview({ preview: { port: 4174, strictPort: true } })
const base = live?.replace(/\/$/, '') ?? 'http://localhost:4174'

function measure(name, path, device, run) {
  const file = `${outDir}/${name}-${device}-${run}.json`
  const args = [
    '--yes lighthouse@13',
    `${base}${path}`,
    '--quiet --output=json',
    `--output-path=${file}`,
    '--chrome-flags="--headless=new"',
    device === 'desktop' ? '--preset=desktop' : '',
  ]
  // Not spawnSync: the preview server runs in this process and must keep going.
  return new Promise((resolve) => {
    const child = spawn(`npx ${args.join(' ')}`, { shell: true, stdio: 'ignore' })
    child.on('close', () => resolve(JSON.parse(readFileSync(file, 'utf8'))))
  })
}

const median = (values) => values.sort((a, b) => a - b)[Math.floor(values.length / 2)]
const seconds = (reports, audit) =>
  `${(median(reports.map((report) => report.audits[audit].numericValue)) / 1000).toFixed(1)} s`

const rows = []
for (const device of devices) {
  for (const [name, path] of Object.entries(pages)) {
    const reports = []
    for (let run = 1; run <= RUNS; run += 1) reports.push(await measure(name, path, device, run))
    const score = (category) =>
      Math.round(median(reports.map((report) => report.categories[category].score)) * 100)
    rows.push({
      page: `${name}, ${device}`,
      performance: score('performance'),
      accessibility: score('accessibility'),
      'best practices': score('best-practices'),
      seo: score('seo'),
      'first paint': seconds(reports, 'first-contentful-paint'),
      'largest paint': seconds(reports, 'largest-contentful-paint'),
      blocking: `${Math.round(median(reports.map((r) => r.audits['total-blocking-time'].numericValue)))} ms`,
      shift: median(reports.map((r) => r.audits['cumulative-layout-shift'].numericValue)).toFixed(3),
    })
  }
}
console.table(rows)
await server?.close()
process.exit(0)
