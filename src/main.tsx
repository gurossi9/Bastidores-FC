// Primeiro import: confere o selo do progresso antes de as stores lerem o LocalStorage.
import './utils/progressSeal'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { TermsGate } from './components/legal/TermsGate'
import { AccessGate } from './components/shared/AccessGate'
import './index.css'

const root = document.getElementById('root')
if (!root) throw new Error('Elemento #root não encontrado')

createRoot(root).render(
  <StrictMode>
    <AccessGate>
      <TermsGate>
        <App />
      </TermsGate>
    </AccessGate>
  </StrictMode>,
)
