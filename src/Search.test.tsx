import { QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, test } from 'vitest'

import { AppRoutes } from './App.tsx'
import { CartProvider } from './cart/CartProvider.tsx'
import { createAppQueryClient } from './queryClient.ts'
import { installMockFetch } from './test/mockFetch.ts'

function product(id: number, title: string) {
  return {
    id,
    title,
    price: 9.99,
    discountPercentage: 0,
    rating: 4,
    reviews: [{}],
    thumbnail: `https://cdn.example/${id}.webp`,
  }
}

const phoneResults = {
  products: [
    {
      id: 101,
      title: 'Apple AirPods Max Silver',
      brand: 'Apple',
      price: 549.99,
      discountPercentage: 13.67,
      rating: 3.47,
      reviews: [{}, {}, {}],
      thumbnail: 'https://cdn.example/airpods.webp',
    },
    product(121, 'iPhone 5s'),
  ],
  total: 2,
  skip: 0,
  limit: 20,
}

function renderApp(initialEntries: string[] = ['/']) {
  const queryClient = createAppQueryClient()

  return render(
    <QueryClientProvider client={queryClient}>
      <CartProvider>
        <MemoryRouter initialEntries={initialEntries}>
          <AppRoutes />
        </MemoryRouter>
      </CartProvider>
    </QueryClientProvider>,
  )
}

describe('Search results page', () => {
  let restoreFetch: () => void

  afterEach(() => {
    restoreFetch()
  })

  test('a direct link with a query shows the matching products as product cards', async () => {
    const { restore } = installMockFetch({
      handlers: {
        'GET /products/search?q=phone&limit=20&skip=0': { body: phoneResults },
      },
    })
    restoreFetch = restore

    renderApp(['/search?q=phone'])

    expect(
      await screen.findByRole('heading', {
        level: 2,
        name: 'Apple AirPods Max Silver',
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Search results for "phone"',
      }),
    ).toBeInTheDocument()
    expect(screen.getByText('Apple')).toBeInTheDocument()
    expect(screen.getByText('$549.99')).toBeInTheDocument()
    expect(screen.getByText('14% Off')).toBeInTheDocument()
    expect(screen.getByLabelText('Rated 3 out of 5')).toBeInTheDocument()
    expect(screen.getByText('(3)')).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /Apple AirPods Max Silver/ }),
    ).toHaveAttribute('href', '/products/101')
    expect(
      screen.getByRole('heading', { level: 2, name: 'iPhone 5s' }),
    ).toBeInTheDocument()
  })

  test('customer sees a loading indicator until the results arrive', async () => {
    let resolveResults: (value: { body: unknown }) => void = () => undefined
    const { restore } = installMockFetch({
      handlers: {
        'GET /products/search?q=phone&limit=20&skip=0': () =>
          new Promise((resolve) => {
            resolveResults = resolve
          }),
      },
    })
    restoreFetch = restore

    renderApp(['/search?q=phone'])

    expect(
      await screen.findByRole('status', { name: 'Loading products' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Search results for "phone"',
      }),
    ).toBeInTheDocument()

    resolveResults({ body: phoneResults })

    expect(
      await screen.findByRole('heading', { level: 2, name: 'iPhone 5s' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  test('a search with no match says that no products were found', async () => {
    const { restore } = installMockFetch({
      handlers: {
        'GET /products/search?q=zzzz&limit=20&skip=0': {
          body: { products: [], total: 0, skip: 0, limit: 20 },
        },
      },
    })
    restoreFetch = restore

    renderApp(['/search?q=zzzz'])

    expect(await screen.findByText('No products found.')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Search results for "zzzz"',
      }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(
      screen.queryByRole('navigation', { name: 'Product list pagination' }),
    ).not.toBeInTheDocument()
  })
})

describe('Search results page without a query', () => {
  let restoreFetch: () => void

  afterEach(() => {
    restoreFetch()
  })

  test.each(['/search', '/search?q=', '/search?q=%20%20'])(
    'a direct link to %s asks for a product name and does not call the API',
    async (path) => {
      const { mockFetch, restore } = installMockFetch({ handlers: {} })
      restoreFetch = restore

      renderApp([path])

      expect(
        screen.getByRole('heading', { level: 1, name: 'Search' }),
      ).toBeInTheDocument()
      expect(
        screen.getByText(
          'Type a product name in the search box and press Enter.',
        ),
      ).toBeInTheDocument()
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
      expect(mockFetch).not.toHaveBeenCalled()
    },
  )
})

describe('Search results pagination', () => {
  let restoreFetch: () => void

  const phonePage1 = {
    products: Array.from({ length: 20 }, (_, index) =>
      product(200 + index, `Phone ${index + 1}`),
    ),
    total: 23,
    skip: 0,
    limit: 20,
  }
  const phonePage2 = {
    products: Array.from({ length: 3 }, (_, index) =>
      product(220 + index, `Phone ${index + 21}`),
    ),
    total: 23,
    skip: 20,
    limit: 20,
  }

  function productTitles() {
    return within(screen.getByRole('main')).getAllByRole('heading', {
      level: 2,
    })
  }

  function pagination() {
    return within(
      screen.getByRole('navigation', { name: 'Product list pagination' }),
    )
  }

  beforeEach(() => {
    const { restore } = installMockFetch({
      handlers: {
        'GET /products/search?q=phone&limit=20&skip=0': { body: phonePage1 },
        'GET /products/search?q=phone&limit=20&skip=20': { body: phonePage2 },
      },
    })
    restoreFetch = restore
  })

  afterEach(() => {
    restoreFetch()
  })

  test('23 results show 20 on page 1, and page 2 shows the other 3 for the same query', async () => {
    const user = userEvent.setup()
    renderApp(['/search?q=phone'])

    expect(
      await screen.findByRole('heading', { level: 2, name: 'Phone 20' }),
    ).toBeInTheDocument()
    expect(productTitles()).toHaveLength(20)
    expect(pagination().getByText('1')).toHaveAttribute('aria-current', 'page')
    expect(pagination().getByText('Previous')).toHaveAttribute(
      'aria-disabled',
      'true',
    )
    expect(pagination().getByRole('link', { name: '2' })).toHaveAttribute(
      'href',
      '/search?q=phone&page=2',
    )

    await user.click(pagination().getByRole('link', { name: '2' }))

    expect(
      await screen.findByRole('heading', { level: 2, name: 'Phone 21' }),
    ).toBeInTheDocument()
    expect(productTitles()).toHaveLength(3)
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Search results for "phone"',
      }),
    ).toBeInTheDocument()
    expect(pagination().getByText('2')).toHaveAttribute('aria-current', 'page')
    expect(pagination().getByText('Next')).toHaveAttribute(
      'aria-disabled',
      'true',
    )
    expect(
      pagination().getByRole('link', { name: 'Previous' }),
    ).toHaveAttribute('href', '/search?q=phone')
  })

  test('a page number past the last page shows page 1, as the product list does', async () => {
    restoreFetch()
    const { restore } = installMockFetch({
      handlers: {
        'GET /products/search?q=phone&limit=20&skip=0': { body: phonePage1 },
        'GET /products/search?q=phone&limit=20&skip=160': {
          body: { products: [], total: 23, skip: 160, limit: 20 },
        },
      },
    })
    restoreFetch = restore

    renderApp(['/search?q=phone&page=9'])

    expect(
      await screen.findByRole('heading', { level: 2, name: 'Phone 1' }),
    ).toBeInTheDocument()
    expect(productTitles()).toHaveLength(20)
    expect(pagination().getByText('1')).toHaveAttribute('aria-current', 'page')
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})

function searchBox() {
  return within(screen.getByRole('banner')).getByRole('searchbox', {
    name: 'Search products',
  })
}

describe('Search box in the header', () => {
  let restoreFetch: () => void

  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    restoreFetch()
  })

  test('customer types a product name on the cart page, presses Enter and sees the results', async () => {
    const { mockFetch, restore } = installMockFetch({
      handlers: {
        'GET /products/search?q=phone&limit=20&skip=0': { body: phoneResults },
      },
    })
    restoreFetch = restore

    const user = userEvent.setup()
    renderApp(['/cart'])

    await user.type(searchBox(), 'phone')
    expect(mockFetch).not.toHaveBeenCalled()

    await user.keyboard('{Enter}')

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Search results for "phone"',
      }),
    ).toBeInTheDocument()
    expect(
      await screen.findByRole('heading', { level: 2, name: 'iPhone 5s' }),
    ).toBeInTheDocument()
    expect(mockFetch).toHaveBeenCalledTimes(1)
  })

  test('pressing Enter with an empty or blank box does not search', async () => {
    const { mockFetch, restore } = installMockFetch({ handlers: {} })
    restoreFetch = restore

    const user = userEvent.setup()
    renderApp(['/cart'])

    await user.click(searchBox())
    await user.keyboard('{Enter}')
    await user.type(searchBox(), '   {Enter}')

    expect(
      screen.getByRole('heading', { level: 1, name: 'Cart' }),
    ).toBeInTheDocument()
    expect(mockFetch).not.toHaveBeenCalled()
  })

  test('spaces around the product name are dropped before searching', async () => {
    const { restore } = installMockFetch({
      handlers: {
        'GET /products/search?q=phone&limit=20&skip=0': { body: phoneResults },
      },
    })
    restoreFetch = restore

    const user = userEvent.setup()
    renderApp(['/cart'])

    await user.type(searchBox(), '  phone  {Enter}')

    expect(
      await screen.findByRole('heading', { level: 2, name: 'iPhone 5s' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Search results for "phone"',
      }),
    ).toBeInTheDocument()
  })

  test('a product name of two words is sent as one query', async () => {
    const { restore } = installMockFetch({
      handlers: {
        'GET /products/search?q=red+lipstick&limit=20&skip=0': {
          body: {
            products: [product(5, 'Red Lipstick')],
            total: 1,
            skip: 0,
            limit: 20,
          },
        },
      },
    })
    restoreFetch = restore

    const user = userEvent.setup()
    renderApp(['/cart'])

    await user.type(searchBox(), 'red lipstick{Enter}')

    expect(
      await screen.findByRole('heading', { level: 2, name: 'Red Lipstick' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Search results for "red lipstick"',
      }),
    ).toBeInTheDocument()
  })

  test('the search box is in the header on every page', () => {
    const { restore } = installMockFetch({ handlers: {} })
    restoreFetch = restore

    const pages = [
      '/',
      '/products',
      '/products/1',
      '/cart',
      '/checkout',
      '/order-success',
      '/search?q=phone',
      '/no-such-page',
    ]
    for (const page of pages) {
      const { unmount } = renderApp([page])
      expect(searchBox()).toBeInTheDocument()
      unmount()
    }
  })
})

describe('Searching an API that has no search endpoint', () => {
  let restoreFetch: () => void

  const sampleCategories = [
    {
      slug: 'beauty',
      name: 'Beauty',
      url: 'https://dummyjson.com/products/category/beauty',
    },
  ]
  const beautyProducts = {
    products: [product(1, 'Essence Mascara Lash Princess')],
    total: 1,
    skip: 0,
    limit: 20,
  }

  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    restoreFetch()
  })

  test('a 404 from the search endpoint shows the error message and the rest of the shop keeps working', async () => {
    const { restore } = installMockFetch({
      handlers: {
        'GET /products/search?q=phone&limit=20&skip=0': {
          body: { message: 'Cannot GET /products/search', statusCode: 404 },
          status: 404,
        },
        'GET /products/categories': { body: sampleCategories },
        'GET /products/category/beauty?limit=20&skip=0': {
          body: beautyProducts,
        },
      },
    })
    restoreFetch = restore

    const user = userEvent.setup()
    renderApp(['/cart'])

    await user.type(searchBox(), 'phone{Enter}')

    expect(
      await screen.findByText('Something went wrong. Please try again.'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Search results for "phone"',
      }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(screen.queryByText('No products found.')).not.toBeInTheDocument()

    await user.click(
      within(screen.getByRole('banner')).getByRole('link', {
        name: 'Products',
      }),
    )

    expect(
      await screen.findByRole('heading', {
        level: 2,
        name: 'Essence Mascara Lash Princess',
      }),
    ).toBeInTheDocument()
    expect(
      screen.queryByText('Something went wrong. Please try again.'),
    ).not.toBeInTheDocument()
  })

  test('a search request that fails outright shows the error message', async () => {
    const { restore } = installMockFetch({
      handlers: {
        'GET /products/search?q=phone&limit=20&skip=0': () => {
          throw new TypeError('Failed to fetch')
        },
      },
    })
    restoreFetch = restore

    renderApp(['/search?q=phone'])

    expect(
      await screen.findByText('Something went wrong. Please try again.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})

// The product list and the search results load their pages the same way, so
// the list's rule for a page that does not exist is pinned here too.
describe('Product list page number past the last page', () => {
  let restoreFetch: () => void

  afterEach(() => {
    restoreFetch()
  })

  test('the product list shows page 1 of the category', async () => {
    const { restore } = installMockFetch({
      handlers: {
        'GET /products/categories': {
          body: [
            {
              slug: 'beauty',
              name: 'Beauty',
              url: 'https://dummyjson.com/products/category/beauty',
            },
          ],
        },
        'GET /products/category/beauty?limit=20&skip=0': {
          body: {
            products: [product(1, 'Essence Mascara Lash Princess')],
            total: 1,
            skip: 0,
            limit: 20,
          },
        },
        'GET /products/category/beauty?limit=20&skip=160': {
          body: { products: [], total: 1, skip: 160, limit: 20 },
        },
      },
    })
    restoreFetch = restore

    renderApp(['/products?category=beauty&page=9'])

    expect(
      await screen.findByRole('heading', {
        level: 2,
        name: 'Essence Mascara Lash Princess',
      }),
    ).toBeInTheDocument()
    expect(
      within(
        screen.getByRole('navigation', { name: 'Product list pagination' }),
      ).getByText('1'),
    ).toHaveAttribute('aria-current', 'page')
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})
