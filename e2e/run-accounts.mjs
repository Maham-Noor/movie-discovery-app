// Setting a variable inside a command works differently on Windows and Mac, so
// this small script does it instead.
import { spawnSync } from 'node:child_process'

const { status } = spawnSync('npx playwright test', {
  shell: true,
  stdio: 'inherit',
  env: { ...process.env, E2E_ACCOUNTS: '1' },
})
process.exit(status ?? 1)
