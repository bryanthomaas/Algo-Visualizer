import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/ios-tokens.css'
import './styles/mobile-native.css'
import './index.css'
import './styles/glisse-ios.css'
import App from './App.tsx'
import { ErrorBoundary } from './ErrorBoundary.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
)
