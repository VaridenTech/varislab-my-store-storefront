export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message?: string) {
    super(message ?? `Request failed with status ${status}`)
    this.name = 'ApiError'
    this.status = status
  }
}

export function getApiBaseUrl(): string {
  const baseUrl = import.meta.env.VITE_API_BASE_URL
  if (!baseUrl) {
    throw new Error(
      'VITE_API_BASE_URL is not set. Add it to your .env file before running the app.',
    )
  }
  return baseUrl.replace(/\/$/, '')
}

// Sends one request. Any answer outside 2xx throws an ApiError with the status code.
export async function apiRequest(path: string, init?: RequestInit): Promise<Response> {
  const url = `${getApiBaseUrl()}${path.startsWith('/') ? path : `/${path}`}`
  const response = await fetch(url, init)

  if (!response.ok) {
    throw new ApiError(response.status)
  }

  return response
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await apiRequest(path, init)
  return response.json() as Promise<T>
}
