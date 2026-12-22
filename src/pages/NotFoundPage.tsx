import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <main>
      <h1>This page doesn’t exist</h1>
      <p>The link may be old, or the address may have a typo.</p>
      <Link to="/">Go to the home page</Link>
    </main>
  )
}
