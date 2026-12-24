import { startTransition, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { App } from './App'
import { preloadPages } from './routes/lazyPage'
import { watchForErrors } from './services/monitoring/reportError'
import './styles/index.css'

watchForErrors()

const root = document.getElementById('root')
if (!root) throw new Error('Missing #root element in index.html')

// A transition lets React draw the first page in small steps, so slow phones can
// still react to taps in between.
startTransition(() => {
  createRoot(root).render(
    <StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </StrictMode>,
  )
})

// Late enough not to compete with the page the visitor came for.
window.addEventListener('load', () => setTimeout(preloadPages, 4000))
