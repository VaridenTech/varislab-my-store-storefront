import { useSearchParams } from 'react-router'

import { useProductSearchPageQuery } from '../api/products.ts'
import { ContentFrame } from '../components/ContentFrame.tsx'
import { LoadError } from '../components/LoadError.tsx'
import { PageTitleBar } from '../components/PageTitleBar.tsx'
import { Pagination } from '../components/Pagination.tsx'
import { ProductCard } from '../components/ProductCard.tsx'
import { Spinner } from '../components/Spinner.tsx'
import { parsePageParam, searchHref } from '../rules/pagination.ts'

export function SearchPage() {
  const [searchParams] = useSearchParams()
  const query = (searchParams.get('q') ?? '').trim()

  const {
    query: resultsQuery,
    currentPage,
    totalPages,
  } = useProductSearchPageQuery(query, parsePageParam(searchParams.get('page')))
  const products = resultsQuery.data?.products ?? []

  // An empty search would ask the API for every product, so nothing is requested.
  if (!query) {
    return (
      <>
        <PageTitleBar title="Search" />
        <ContentFrame className="py-8">
          <p className="py-8 text-center text-text-muted">
            Type a product name in the search box and press Enter.
          </p>
        </ContentFrame>
      </>
    )
  }

  return (
    <>
      <PageTitleBar title={`Search results for "${query}"`} />
      <ContentFrame className="py-8">
        {resultsQuery.isPending ? <Spinner label="Loading products" /> : null}
        {resultsQuery.isError ? <LoadError /> : null}
        {resultsQuery.isSuccess && products.length > 0 ? (
          <>
            <div className="grid grid-cols-5 gap-6" aria-label="Search results">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
            <Pagination
              hrefForPage={(page) => searchHref(query, page)}
              currentPage={currentPage}
              totalPages={totalPages}
            />
          </>
        ) : null}
        {resultsQuery.isSuccess && resultsQuery.data.total === 0 ? (
          <p className="py-8 text-center text-text-muted">No products found.</p>
        ) : null}
      </ContentFrame>
    </>
  )
}
