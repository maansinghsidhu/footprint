import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { AuthProvider } from './auth/AuthContext'
import { ConvertProvider } from './state/ConvertContext'
import './index.css'

const root = document.getElementById('root')
if (!root) throw new Error('The page is missing its root element.')

createRoot(root).render(
  <StrictMode>
    <AuthProvider>
      <ConvertProvider>
        <App />
      </ConvertProvider>
    </AuthProvider>
  </StrictMode>,
)
