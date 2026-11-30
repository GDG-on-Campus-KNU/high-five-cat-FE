import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import InAppBrowserGuard from './components/InAppBrowserGuard'
import './index.css'
import Root from './Root'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <InAppBrowserGuard>
      <Root />
    </InAppBrowserGuard>
  </StrictMode>,
)
