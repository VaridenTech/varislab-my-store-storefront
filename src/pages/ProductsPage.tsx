import { Link, useSearchParams } from 'react-router'

import {
  useCategoryProductsPageQuery,
  useProductCategoriesQuery,
} from '../api/products.ts'
import { CategorySidebar } from '../components/CategorySidebar.tsx'
import { ContentFrame } from '../components/ContentFrame.tsx'
import { LoadError } from '../components/LoadError.tsx'
import { PageTitleBar } from '../components/PageTitleBar.tsx'
import { Pagination } from '../components/Pagination.tsx'
import { ProductCard } from '../components/ProductCard.tsx'
import { Spinner } from '../components/Spinner.tsx'
import { parsePageParam, productsListHref } from '../rules/pagination.ts'

export function ProductsPage() {
  const [searchParams] = useSearchParams()
  const categoryParam = searchParams.get('category')
  const pageFromUrl = parsePageParam(searchParams.get('page'))

  const categoriesQuery = useProductCategoriesQuery()
  const firstCategorySlug = categoriesQuery.data?.[0]?.slug

  const categories = categoriesQuery.data ?? []
  const isUnknownCategory =
    categoriesQuery.isSuccess &&
    categoryParam !== null &&
    !categories.some((category) => category.slug === categoryParam)

  const activeSlug = categoryParam ?? firstCategorySlug
  const activeCategory = categories.find((category) => category.slug === activeSlug)

  const {
    query: displayQuery,
    currentPage,
    totalPages,
  } = useCategoryProductsPageQuery(activeSlug, pageFromUrl)

  const pageTitle = isUnknownCategory
    ? 'Page Not Found'
    : categoriesQuery.isSuccess && activeCategory
      ? activeCategory.name
      : 'Products'

  if (isUnknownCategory) {
    return (
      <>
        <PageTitleBar title="Page Not Found" />
        <ContentFrame className="py-12 text-center">
          <Link
            to="/"
            className="text-primary hover:text-primary-hover underline focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
          >
            Back to home
          </Link>
        </ContentFrame>
      </>
    )
  }

  const products = displayQuery.data?.products ?? []
  const showEmptyMessage =
    displayQuery.isSuccess &&
    products.length === 0 &&
    displayQuery.data.total === 0

  // With no category in the URL the list shows the first category. If the
  // category list failed to load there is nothing to wait for, so say so.
  const hasNoCategoryToShow = categoriesQuery.isError && !activeSlug

  const showProductSpinner = !hasNoCategoryToShow && displayQuery.isPending

  return (
    <>
      <PageTitleBar title={pageTitle} />
      <ContentFrame className="py-8">
        <div className="flex gap-8">
          <aside className="w-48 shrink-0">
            {categoriesQuery.isPending ? (
              <Spinner label="Loading categories" />
            ) : null}
            {categoriesQuery.isError && !hasNoCategoryToShow ? (
              <LoadError />
            ) : null}
            {categoriesQuery.isSuccess ? (
              <CategorySidebar
                categories={categoriesQuery.data}
                activeSlug={activeSlug}
              />
            ) : null}
          </aside>

          <div className="min-w-0 flex-1">
            {showProductSpinner ? (
              <Spinner label="Loading products" />
            ) : null}
            {displayQuery.isError || hasNoCategoryToShow ? <LoadError /> : null}
            {displayQuery.isSuccess && products.length > 0 ? (
              <>
                <div className="grid grid-cols-4 gap-6" aria-label="Products">
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
                {activeSlug ? (
                  <Pagination
                    hrefForPage={(page) => productsListHref(activeSlug, page)}
                    currentPage={currentPage}
                    totalPages={totalPages}
                  />
                ) : null}
              </>
            ) : null}
            {showEmptyMessage ? (
              <p className="text-text-muted">No products found.</p>
            ) : null}
          </div>
        </div>
      </ContentFrame>
    </>
  )
}