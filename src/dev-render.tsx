// Dev only: renders the page client side, since the prerender runs at build.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'

export function render() {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
