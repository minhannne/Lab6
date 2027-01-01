import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { initializeObservability } from './lib/observability'
import './index.css'
import App from './App.tsx'

initializeObservability()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
