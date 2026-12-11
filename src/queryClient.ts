import { QueryClient } from '@tanstack/react-query'

import { ApiError } from './api/client.ts'

function shouldRetryQuery(failureCount: number, error: Error): boolean {
  if (error instanceof ApiError && error.status === 404) {
    return false
  }
  return failureCount < 1
}

export function createAppQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        networkMode: 'always',
        staleTime: 5 * 60 * 1000,
        retry: shouldRetryQuery,
        retryDelay: 0,
      },
      mutations: {
        networkMode: 'always',
        retry: false,
      },
    },
  })
}