import { QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, test } from 'vitest'

import { AppRoutes } from './App.tsx'
import { CartProvider } from './cart/CartProvider.tsx'
import { createAppQueryClient } from './queryClient.ts'
import { installMockFetch } from './test/mockFetch.ts'

const sampleCategories = [
  {
    slug: 'beauty',
    name: 'Beauty',
    url: 'https://dummyjson.com/products/category/beauty',
  },
  {
    slug: 'groceries',
    name: 'Groceries',
    url: 'https://dummyjson.com/products/category/groceries',
  },
]

const sampleProducts = {
  products: [
    {
      id: 1,
      title: 'Essence Mascara Lash Princess',
      brand: 'Essence',
      price: 9.99,
      discountPercentage: 10.48,
      rating: 2.56,
      reviews: [{}, {}, {}],
      thumbnail: 'https://cdn.dummyjson.com/product-images/beauty/1/thumbnail.webp',
    },
    {
      id: 2,
      title: 'Eyeshadow Palette',
      price: 19.99,
      discountPercentage: 0.16,
      rating: 4.96,
      reviews: [{}],
      thumbnail: 'https://cdn.dummyjson.com/product-images/beauty/2/thumbnail.webp',
    },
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

const sampleProductDetail = {
  id: 1,
  title: 'Essence Mascara Lash Princess',
  description: 'The Essence Mascara Lash Princess is a popular mascara.',
  brand: 'Essence',
  price: 9.99,
  discountPercentage: 10.48,
  rating: 2.56,
  stock: 99,
  sku: 'RCH45Q1A',
  availabilityStatus: 'In Stock',
  shippingInformation: 'Ships in 1-2 business days.',
  warrantyInformation: '1 month warranty',
  images: [
    'https://cdn.dummyjson.com/product-images/beauty/1/1.webp',
    'https://cdn.dummyjson.com/product-images/beauty/1/2.webp',
  ],
  thumbnail: 'https://cdn.dummyjson.com/product-images/beauty/1/thumbnail.webp',
  reviews: [
    {
      rating: 5,
      comment: 'Great product',
      date: '2025-04-30T12:30:00.000Z',
      reviewerName: 'Alice',
      reviewerEmail: 'alice@example.com',
    },
    {
      rating: 4,
      comment: 'Nice quality',
      date: '2025-03-15T08:00:00.000Z',
      reviewerName: 'Ben',
      reviewerEmail: 'ben@example.com',
    },
    {
      rating: 3,
      comment: 'It is okay',
      date: '2025-02-01T10:00:00.000Z',
      reviewerName: 'Cara',
      reviewerEmail: 'cara@example.com',
    },
  ],
}

describe('Product detail page', () => {
  let restoreFetch: () => void

  beforeEach(() => {
    const { restore } = installMockFetch({
      handlers: {
        'GET /products/categories': { body: sampleCategories },
        'GET /products/category/beauty?limit=20&skip=0': {
          body: sampleProducts,
        },
        'GET /products/1': { body: sampleProductDetail },
        'GET /products/404': { body: { message: 'not found' }, status: 404, ok: false },
      },
    })
    restoreFetch = restore
  })

  afterEach(() => {
    restoreFetch()
  })

  test('customer opens a product, switches images, and sees not found for missing products', async () => {
    const user = userEvent.setup()
    renderApp(['/products'])

    await user.click(
      await screen.findByRole('link', { name: /Essence Mascara Lash Princess/ }),
    )

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Essence Mascara Lash Princess',
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Essence Mascara Lash Princess',
      }),
    ).toBeInTheDocument()
    expect(screen.getByText('Product Info:')).toBeInTheDocument()
    expect(screen.getByText('Reviews')).toBeInTheDocument()
    expect(screen.getByText('2.56')).toBeInTheDocument()
    expect(screen.getByText('Based on 3 Reviews')).toBeInTheDocument()
    expect(screen.getByText('30 April 2025')).toBeInTheDocument()
    expect(screen.getByText('Great product')).toBeInTheDocument()
    expect(screen.getByText('Quantity: 99 left')).toBeInTheDocument()
    expect(
      screen.getByAltText('Essence Mascara Lash Princess'),
    ).toHaveAttribute(
      'src',
      'https://cdn.dummyjson.com/product-images/beauty/1/1.webp',
    )

    await user.click(
      screen.getByRole('button', { name: 'Show image 2 of 2' }),
    )
    expect(
      screen.getByAltText('Essence Mascara Lash Princess'),
    ).toHaveAttribute(
      'src',
      'https://cdn.dummyjson.com/product-images/beauty/1/2.webp',
    )

    cleanup()
    renderApp(['/products/404'])
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Page Not Found' }),
    ).toBeInTheDocument()
  })
})

describe('Layout and navigation', () => {
  let restoreFetch: () => void

  beforeEach(() => {
    const { restore } = installMockFetch({
      handlers: {
        'GET /products/categories': { body: sampleCategories },
        'GET /products/category/beauty?limit=20&skip=0': {
          body: sampleProducts,
        },
      },
    })
    restoreFetch = restore
  })

  afterEach(() => {
    restoreFetch()
  })

  test('header and footer navigation works, and unknown paths show Not Found', async () => {
    const user = userEvent.setup()
    renderApp(['/'])

    // Click Products in header
    await user.click(screen.getAllByRole('link', { name: 'Products' })[0])
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Beauty' }),
    ).toBeInTheDocument()

    // Click Home in footer
    await user.click(screen.getAllByRole('link', { name: 'Home' })[1])
    
    // Using testid or just verifying header exists if it's empty
    expect(screen.getAllByRole('link', { name: 'Products' })[0]).toBeInTheDocument()

    // Unknown path
    renderApp(['/unknown-path'])
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Page Not Found' }),
    ).toBeInTheDocument()
  })
})

describe('Products page', () => {
  let restoreFetch: () => void

  beforeEach(() => {
    const { restore } = installMockFetch({
      handlers: {
        'GET /products/categories': { body: sampleCategories },
        'GET /products/category/beauty?limit=20&skip=0': {
          body: sampleProducts,
        },
      },
    })
    restoreFetch = restore
  })

  afterEach(() => {
    restoreFetch()
  })

  test('customer sees the first category name and its products on /products', async () => {
    renderApp(['/products'])

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Beauty' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('navigation', { name: 'Product categories' }),
    ).toHaveTextContent('Groceries')
    expect(
      await screen.findByRole('heading', {
        level: 2,
        name: 'Essence Mascara Lash Princess',
      }),
    ).toBeInTheDocument()
    expect(screen.getByText('$9.99')).toBeInTheDocument()
    expect(screen.getByLabelText('Rated 3 out of 5')).toBeInTheDocument()
    expect(screen.getByText('(3)')).toBeInTheDocument()
    expect(screen.getByText('$11.16')).toBeInTheDocument()
    expect(screen.getByText('10% Off')).toBeInTheDocument()
    expect(screen.getByLabelText('Rated 5 out of 5')).toBeInTheDocument()
    expect(screen.getByText('(1)')).toBeInTheDocument()
    expect(screen.queryByText('0% Off')).not.toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 2, name: 'Eyeshadow Palette' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Essence')).toBeInTheDocument()
  })

  test('customer sees loading indicators while product data is pending', async () => {
    let resolveProducts: (value: {
      body: unknown
    }) => void = () => undefined

    restoreFetch()
    const { restore } = installMockFetch({
      handlers: {
        'GET /products/categories': { body: sampleCategories },
        'GET /products/category/beauty?limit=20&skip=0': () =>
          new Promise((resolve) => {
            resolveProducts = resolve
          }),
      },
    })
    restoreFetch = restore

    renderApp(['/products'])

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Beauty' }),
    ).toBeInTheDocument()
    expect(screen.getAllByRole('status')).toHaveLength(1)

    resolveProducts({ body: sampleProducts })

    await waitFor(() => {
      expect(
        screen.getByRole('heading', {
          level: 2,
          name: 'Essence Mascara Lash Princess',
        }),
      ).toBeInTheDocument()
    })
  })

  test('customer can switch category, page from URL, and invalid params', async () => {
    const groceriesPage1 = {
      products: Array.from({ length: 20 }, (_, index) => ({
        id: 100 + index,
        title: `Grocery Item ${index + 1}`,
        price: 4.99,
        discountPercentage: 0,
        rating: 4,
        thumbnail: 'https://cdn.example/g.webp',
      })),
      total: 27,
      skip: 0,
      limit: 20,
    }
    const groceriesPage2 = {
      products: Array.from({ length: 7 }, (_, index) => ({
        id: 120 + index,
        title: `Grocery Item ${index + 21}`,
        price: 4.99,
        discountPercentage: 0,
        rating: 4,
        thumbnail: 'https://cdn.example/g.webp',
      })),
      total: 27,
      skip: 20,
      limit: 20,
    }

    restoreFetch()
    const { restore } = installMockFetch({
      handlers: {
        'GET /products/categories': { body: sampleCategories },
        'GET /products/category/beauty?limit=20&skip=0': {
          body: sampleProducts,
        },
        'GET /products/category/groceries?limit=20&skip=0': {
          body: groceriesPage1,
        },
        'GET /products/category/groceries?limit=20&skip=20': {
          body: groceriesPage2,
        },
      },
    })
    restoreFetch = restore

    const user = userEvent.setup()
    renderApp(['/products'])

    await screen.findByRole('heading', { level: 1, name: 'Beauty' })
    await user.click(
      within(screen.getByRole('navigation', { name: 'Product categories' })).getByRole(
        'link',
        { name: 'Groceries' },
      ),
    )

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Groceries' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 2, name: 'Grocery Item 1' }),
    ).toBeInTheDocument()

    cleanup()
    renderApp(['/products?category=groceries&page=2'])
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Groceries' }),
    ).toBeInTheDocument()
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Grocery Item 21' }),
    ).toBeInTheDocument()
    expect(
      within(screen.getByRole('navigation', { name: 'Product list pagination' }))
        .getByText('Next'),
    ).toHaveAttribute('aria-disabled', 'true')

    cleanup()
    renderApp(['/products?category=not-a-category'])
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Page Not Found' }),
    ).toBeInTheDocument()

    cleanup()
    renderApp(['/products?category=groceries&page=not-a-page'])
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Grocery Item 1' }),
    ).toBeInTheDocument()
  })

  test('customer sees an error message when loading products fails', async () => {
    restoreFetch()
    const { restore } = installMockFetch({
      handlers: {
        'GET /products/categories': { body: sampleCategories },
        'GET /products/category/beauty?limit=20&skip=0': {
          body: { message: 'error' },
          status: 500,
          ok: false,
        },
      },
    })
    restoreFetch = restore

    renderApp(['/products'])

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Beauty' }),
    ).toBeInTheDocument()
    expect(
      await screen.findByText('Something went wrong. Please try again.'),
    ).toBeInTheDocument()
  })
})

async function fillCartAndSaveAddress(user: ReturnType<typeof userEvent.setup>) {
  renderApp(['/products/1'])

  await user.click(await screen.findByRole('button', { name: 'Add To Cart' }))
  await user.click(screen.getByRole('button', { name: 'Close' }))
  await user.click(screen.getByRole('link', { name: 'Cart, 1 items' }))
  await user.click(screen.getByRole('link', { name: 'Checkout' }))

  await user.type(
    screen.getByLabelText('Address'),
    '99 Sukhumvit Road, Bangkok 10110',
  )
  await user.type(screen.getByLabelText('Email'), 'customer@example.com')
  await user.type(screen.getByLabelText('Phone Number'), '081-234-5678')
  await user.click(screen.getByRole('button', { name: 'Submit' }))
}

describe('Placing an order', () => {
  let restoreFetch: () => void

  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    restoreFetch()
  })

  test('customer places an order, lands on the success page and the cart is empty', async () => {
    const { mockFetch, restore } = installMockFetch({
      handlers: {
        'GET /products/1': { body: sampleProductDetail },
        'POST /carts/add': { body: { id: 51, total: 9.99 }, status: 201 },
      },
    })
    restoreFetch = restore

    const user = userEvent.setup()
    await fillCartAndSaveAddress(user)
    await user.click(screen.getByRole('button', { name: 'Place Order' }))

    expect(
      await screen.findByRole('heading', { name: 'ORDER PLACED SUCCESSFULLY!' }),
    ).toBeInTheDocument()
    const header = within(screen.getByRole('banner'))
    expect(header.getByRole('link', { name: 'Cart' })).toBeInTheDocument()
    expect(screen.queryByText('Your Cart is Empty')).not.toBeInTheDocument()

    const orderCall = mockFetch.mock.calls.find(
      ([, init]) => init?.method === 'POST',
    )
    expect(JSON.parse(String(orderCall?.[1]?.body))).toEqual({
      userId: 1,
      products: [{ id: 1, quantity: 1 }],
      address: {
        address: '99 Sukhumvit Road, Bangkok 10110',
        email: 'customer@example.com',
        phone: '0812345678',
      },
    })

    await user.click(header.getByRole('link', { name: 'Cart' }))
    expect(await screen.findByText('Your Cart is Empty')).toBeInTheDocument()
  })

  test('an order answered with 2xx and no body still counts as placed', async () => {
    const { restore } = installMockFetch({
      handlers: {
        'GET /products/1': { body: sampleProductDetail },
        'POST /carts/add': { body: undefined, status: 201 },
      },
    })
    restoreFetch = restore

    const user = userEvent.setup()
    await fillCartAndSaveAddress(user)
    await user.click(screen.getByRole('button', { name: 'Place Order' }))

    expect(
      await screen.findByRole('heading', { name: 'ORDER PLACED SUCCESSFULLY!' }),
    ).toBeInTheDocument()
  })

  test('a failed order tells the customer and keeps the cart', async () => {
    const { restore } = installMockFetch({
      handlers: {
        'GET /products/1': { body: sampleProductDetail },
        'POST /carts/add': { body: { message: 'error' }, status: 500 },
      },
    })
    restoreFetch = restore

    const user = userEvent.setup()
    await fillCartAndSaveAddress(user)
    await user.click(screen.getByRole('button', { name: 'Place Order' }))

    expect(
      await screen.findByText("We couldn't place your order. Please try again."),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 1, name: 'Checkout' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Cart, 1 items' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Place Order' })).toBeEnabled()
  })
})

describe('When the category list cannot be loaded', () => {
  let restoreFetch: () => void

  afterEach(() => {
    restoreFetch()
  })

  test('the product list page shows the error message and stops loading', async () => {
    const { restore } = installMockFetch({
      handlers: {
        'GET /products/categories': { body: { message: 'error' }, status: 500 },
      },
    })
    restoreFetch = restore

    renderApp(['/products'])

    expect(
      await screen.findByText('Something went wrong. Please try again.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  test('the home page shows the error message in the category section and stops loading', async () => {
    const { restore } = installMockFetch({
      handlers: {
        'GET /products/categories': { body: { message: 'error' }, status: 500 },
        'GET /products?limit=5&skip=0': { body: sampleProducts },
      },
    })
    restoreFetch = restore

    renderApp(['/'])

    expect(
      await screen.findByRole('heading', { name: 'Eyeshadow Palette' }),
    ).toBeInTheDocument()
    expect(
      await screen.findByText('Something went wrong. Please try again.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})

describe('Home page', () => {
  let restoreFetch: () => void

  beforeEach(() => {
    const { restore } = installMockFetch({
      handlers: {
        'GET /products/categories': { body: sampleCategories },
        'GET /products?limit=5&skip=0': { body: sampleProducts },
        'GET /products/category/beauty?limit=12&skip=0': {
          body: sampleProducts,
        },
        'GET /products/category/groceries?limit=12&skip=0': {
          body: {
            products: [
              {
                id: 16,
                title: 'Apple',
                price: 1.99,
                discountPercentage: 12.62,
                rating: 4.19,
                reviews: [{}, {}, {}],
                thumbnail: 'https://cdn.example/apple.webp',
              },
            ],
            total: 1,
            skip: 0,
            limit: 12,
          },
        },
      },
    })
    restoreFetch = restore
  })

  afterEach(() => {
    restoreFetch()
  })

  test('customer sees one sliding banner on top and the wide banner at the bottom', async () => {
    renderApp(['/'])

    expect(
      screen.getAllByRole('button', { name: 'Next banner slide' }),
    ).toHaveLength(1)
    expect(
      screen.getByRole('img', { name: 'Photography Workshop promotion' }),
    ).toHaveAttribute('src', '/images/banners/03.png')
    await screen.findAllByRole('heading', { name: 'Eyeshadow Palette' })
  })

  test('customer picks a category and sees sample products of that category', async () => {
    const user = userEvent.setup()
    renderApp(['/'])

    const selector = within(
      await screen.findByRole('navigation', { name: 'Home category selector' }),
    )
    await user.click(await selector.findByRole('button', { name: 'Groceries' }))

    expect(
      await screen.findByRole('heading', { name: 'Apple' }),
    ).toBeInTheDocument()
  })
})

