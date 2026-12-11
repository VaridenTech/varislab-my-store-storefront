import { vi } from 'vitest'

type MockResponse = {
  body: unknown
  status?: number
  ok?: boolean
}

type MockHandler =
  | MockResponse
  | (() => MockResponse | Promise<MockResponse>)

type MockFetchOptions = {
  handlers: Record<string, MockHandler>
}

function requestKey(method: string, url: string): string {
  const parsed = new URL(url, 'http://localhost')
  return `${method.toUpperCase()} ${parsed.pathname}${parsed.search}`
}

export function installMockFetch({ handlers }: MockFetchOptions) {
  const originalFetch = globalThis.fetch

  const mockFetch = vi.fn(
    async (input: RequestInfo | URL, init?: RequestInit) => {
      const url =
        typeof input === 'string'
          ? input
          : input instanceof URL
            ? input.href
            : input.url
      const method = init?.method ?? 'GET'
      const key = requestKey(method, url)
      const handler = handlers[key]

      if (!handler) {
        throw new Error(`Unhandled fetch: ${key}`)
      }

      const resolved =
        typeof handler === 'function' ? await handler() : handler
      const status = resolved.status ?? 200
      const ok = resolved.ok ?? (status >= 200 && status < 300)

      return new Response(JSON.stringify(resolved.body), {
        status,
        headers: { 'Content-Type': 'application/json' },
        statusText: ok ? 'OK' : 'Error',
      })
    },
  )

  globalThis.fetch = mockFetch as typeof fetch

  return {
    mockFetch,
    restore() {
      globalThis.fetch = originalFetch
    },
  }
}