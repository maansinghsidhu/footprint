import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { AuthProvider } from './auth/AuthContext'
import { ConvertProvider } from './state/ConvertContext'
import { EntitlementProvider } from './state/EntitlementContext'
import { PreferencesProvider } from './state/PreferencesContext'
import { syncNativeLocaleOnBoot } from './i18n'
import './index.css'

const root = document.getElementById('root')
if (!root) throw new Error('The page is missing its root element.')

void syncNativeLocaleOnBoot()

createRoot(root).render(
  <StrictMode>
    <PreferencesProvider>
      <EntitlementProvider>
        <AuthProvider>
          <ConvertProvider>
            <App />
          </ConvertProvider>
        </AuthProvider>
      </EntitlementProvider>
    </PreferencesProvider>
  </StrictMode>,
)
