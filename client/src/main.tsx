import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import App from './App.tsx'
import Prototype from './pages/Prototype.tsx'

const queryClient = new QueryClient()
const isPrototype = window.location.pathname === '/prototype'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isPrototype ? (
      <Prototype />
    ) : (
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    )}
  </StrictMode>,
)
