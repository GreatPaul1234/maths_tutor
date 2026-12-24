import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource/kanit/latin-400.css'
import '@fontsource/kanit/latin-500.css'
import '@fontsource/kanit/latin-600.css'
import '@fontsource/kanit/latin-ext-400.css'
import '@fontsource/kanit/latin-ext-500.css'
import '@fontsource/kanit/latin-ext-600.css'
import './styles.css'
import App from './App.jsx'
import { StoreProvider } from './store.jsx'
import { TutorProvider } from './tutor.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <StoreProvider>
        <TutorProvider>
          <App />
        </TutorProvider>
      </StoreProvider>
    </BrowserRouter>
  </StrictMode>,
)
