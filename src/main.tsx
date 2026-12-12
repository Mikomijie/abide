import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App'
import './styles/index.css'

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)

// In production the page arrives prerendered, so hydrate it. In dev it is empty.
if (root.firstElementChild) hydrateRoot(root, app)
else createRoot(root).render(app)
