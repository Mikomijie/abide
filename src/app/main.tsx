import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import '../styles/index.css'

// Lets the app open without network. The landing page does not use it.
if (import.meta.env.PROD && 'serviceWorker' in navigator)
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/app-sw.js', { scope: '/app' })
      .then(() => navigator.serviceWorker.ready)
      .then(({ active }) => active?.postMessage(performance.getEntriesByType('resource').map((r) => r.name)))
      .catch(() => {})
  })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
