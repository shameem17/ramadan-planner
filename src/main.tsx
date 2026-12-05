import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import { ErrorBoundary } from './app/ErrorBoundary'
import { guardStorage } from './app/storage'
import { reloadOnResetElsewhere } from './db/reset'
import { registerServiceWorker } from './pwa/register'
import '@fontsource/hind-siliguri/400.css'
import '@fontsource/hind-siliguri/600.css'
import '@fontsource/amiri/400.css'
import '@fontsource/amiri-quran/400.css'
import '@fontsource/noto-serif-bengali/600.css'
import '@fontsource-variable/manrope'
import './styles/index.css'

const root = document.getElementById('root')
if (!root) throw new Error('#root missing')
guardStorage()
registerServiceWorker()
reloadOnResetElsewhere()

createRoot(root).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
)
