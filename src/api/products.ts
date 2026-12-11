import { useQuery } from '@tanstack/react-query'

import { clampPage, getPageCount, PRODUCTS_PAGE_SIZE } from '../rules/pagination.ts'
import { apiFetch } from './client.ts'
import type { Category, ProductDetail, ProductsByCategoryResponse } from './types.ts'

export function fetchProductCategories(): Promise<Category[]> {
  return apiFetch<Category[]>('/products/categories')
}

export function fetchProductsByCategory(
  slug: string,
  limit: number,
  skip: number,
): Promise<ProductsByCategoryResponse> {
  const params = new URLSearchParams({
    limit: String(limit),
    skip: String(skip),
  })
  return apiFetch<ProductsByCategoryResponse>(
    `/products/category/${encodeURIComponent(slug)}?${params}`,
  )
}

export const categoryQueryKey = ['product-categories'] as const

export function productsByCategoryQueryKey(
  slug: string,
  limit: number,
  skip: number,
) {
  return ['products-by-category', slug, limit, skip] as const
}

export function useProductCategoriesQuery() {
  return useQuery({
    queryKey: categoryQueryKey,
    queryFn: fetchProductCategories,
  })
}

export function useProductsByCategoryQuery(
  slug: string | undefined,
  limit: number,
  skip: number,
) {
  return useQuery({
    queryKey: slug
      ? productsByCategoryQueryKey(slug, limit, skip)
      : ['products-by-category', 'pending'],
    queryFn: () => fetchProductsByCategory(slug!, limit, skip),
    enabled: Boolean(slug),
  })
}

export function fetchProductById(id: number): Promise<ProductDetail> {
  return apiFetch<ProductDetail>(`/products/${id}`)
}

export const productDetailQueryKey = (id: number) =>
  ['product-detail', id] as const

export function useProductDetailQuery(id: number | undefined) {
  return useQuery({
    queryKey: id !== undefined ? productDetailQueryKey(id) : ['product-detail', 'pending'],
    queryFn: () => fetchProductById(id!),
    enabled: id !== undefined,
  })
}
export function fetchProducts(
  limit: number,
  skip: number,
): Promise<ProductsByCategoryResponse> {
  const params = new URLSearchParams({ limit: String(limit), skip: String(skip) })
  return apiFetch<ProductsByCategoryResponse>(`/products?${params}`)
}

export function useDealsProductsQuery() {
  return useQuery({
    queryKey: ['deals-products', 5] as const,
    queryFn: () => fetchProducts(5, 0),
  })
}

export function fetchProductSearch(
  query: string,
  limit: number,
  skip: number,
): Promise<ProductsByCategoryResponse> {
  const params = new URLSearchParams({
    q: query,
    limit: String(limit),
    skip: String(skip),
  })
  return apiFetch<ProductsByCategoryResponse>(`/products/search?${params}`)
}

type ProductsPageSource = {
  // Names the list in the query cache. The page size and offset are added to it.
  listKey: readonly unknown[]
  fetchPage: (limit: number, skip: number) => Promise<ProductsByCategoryResponse>
  enabled: boolean
}

// Loads one page of a product list, 20 products a page. A page number past the
// last page shows page 1 instead, which takes a second request.
function useProductsPageQuery(source: ProductsPageSource, pageFromUrl: number) {
  const pageQueryOptions = (skip: number) => ({
    queryKey: [...source.listKey, PRODUCTS_PAGE_SIZE, skip],
    queryFn: () => source.fetchPage(PRODUCTS_PAGE_SIZE, skip),
    enabled: source.enabled,
  })

  const requestedSkip = (pageFromUrl - 1) * PRODUCTS_PAGE_SIZE
  const requestedQuery = useQuery(pageQueryOptions(requestedSkip))

  const shownSkip = requestedQuery.data
    ? (clampPage(pageFromUrl, requestedQuery.data.total, PRODUCTS_PAGE_SIZE) - 1) *
      PRODUCTS_PAGE_SIZE
    : requestedSkip
  const shownQuery = useQuery(pageQueryOptions(shownSkip))

  const query = shownSkip === requestedSkip ? requestedQuery : shownQuery

  return {
    query,
    currentPage: query.data
      ? clampPage(pageFromUrl, query.data.total, PRODUCTS_PAGE_SIZE)
      : pageFromUrl,
    totalPages: query.data ? getPageCount(query.data.total, PRODUCTS_PAGE_SIZE) : 1,
  }
}

export function useCategoryProductsPageQuery(
  slug: string | undefined,
  pageFromUrl: number,
) {
  return useProductsPageQuery(
    {
      listKey: ['products-by-category', slug ?? 'pending'],
      fetchPage: (limit, skip) => fetchProductsByCategory(slug!, limit, skip),
      enabled: Boolean(slug),
    },
    pageFromUrl,
  )
}

// An empty query is never sent: the API would answer with every product.
export function useProductSearchPageQuery(query: string, pageFromUrl: number) {
  return useProductsPageQuery(
    {
      listKey: ['product-search', query],
      fetchPage: (limit, skip) => fetchProductSearch(query, limit, skip),
      enabled: query !== '',
    },
    pageFromUrl,
  )
}
