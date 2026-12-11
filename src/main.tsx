import { QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import './index.css'
import App from './App.tsx'
import { createAppQueryClient } from './queryClient.ts'

const rootElement = document.getElementById('root')!

function renderConfigError(message: string) {
  createRoot(rootElement).render(
    <main className="mx-auto max-w-[1200px] p-4 text-danger">{message}</main>,
  )
}

function bootstrap() {
  if (!import.meta.env.VITE_API_BASE_URL) {
    renderConfigError(
      'VITE_API_BASE_URL is not set. Add it to your .env file before running the app.',
    )
    return
  }

  const queryClient = createAppQueryClient()

  createRoot(rootElement).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </StrictMode>,
  )
}

bootstrap()