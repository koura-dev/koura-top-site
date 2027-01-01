import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { AdminApp } from './features/admin/AdminApp'
import './styles/index.css'

// The admin has its own entry so it never downloads the public site's code:
// no three.js, no motion, no page components.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AdminApp />
  </StrictMode>,
)
