import { StrictMode } from 'react'
import { hydrateRoot, createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { AppRoutes } from './routes'
import './styles/index.css'

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  </StrictMode>
)

// Prerendered HTML is present on first load, so hydrate; fall back to a fresh
// render if the markup was stripped (dev server, or a cache serving the shell).
if (root.hasChildNodes()) hydrateRoot(root, app)
else createRoot(root).render(app)
