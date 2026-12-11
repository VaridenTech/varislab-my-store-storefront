export const PRODUCTS_PAGE_SIZE = 20

export function getPageCount(total: number, pageSize: number): number {
  if (total <= 0) {
    return 1
  }
  return Math.ceil(total / pageSize)
}

export function parsePageParam(pageParam: string | null): number {
  if (!pageParam) {
    return 1
  }
  const parsed = Number(pageParam)
  if (!Number.isInteger(parsed) || parsed < 1) {
    return 1
  }
  return parsed
}

export function clampPage(page: number, total: number, pageSize: number): number {
  const maxPage = getPageCount(total, pageSize)
  if (page > maxPage) {
    return 1
  }
  return page
}

export function productsListHref(categorySlug: string, page: number): string {
  const params = new URLSearchParams({ category: categorySlug })
  if (page > 1) {
    params.set('page', String(page))
  }
  return `/products?${params.toString()}`
}
export function searchHref(query: string, page = 1): string {
  const params = new URLSearchParams({ q: query })
  if (page > 1) {
    params.set('page', String(page))
  }
  return `/search?${params.toString()}`
}
