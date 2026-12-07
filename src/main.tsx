import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-500.css'
import '@fontsource/inter/latin-600.css'
import '@fontsource-variable/noto-sans-kr'
import '@/styles/tokens.css'
import '@/styles/base.css'
import App from './App.tsx'
import { DISCIPLINES } from './features/disciplines'
import { initProgress } from './store/progress'

initProgress(DISCIPLINES)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
