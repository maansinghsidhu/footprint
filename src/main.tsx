import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { AuthProvider } from './auth/AuthContext'
import { ConvertProvider } from './state/ConvertContext'
import { EntitlementProvider } from './state/EntitlementContext'
import './index.css'

const root = document.getElementById('root')
if (!root) throw new Error('The page is missing its root element.')

createRoot(root).render(
  <StrictMode>
    <EntitlementProvider>
      <AuthProvider>
        <ConvertProvider>
          <App />
        </ConvertProvider>
      </AuthProvider>
    </EntitlementProvider>
  </StrictMode>,
)
