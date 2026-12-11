import { Link } from 'react-router'

type PaginationProps = {
  // The address of a page of the list this pagination belongs to.
  hrefForPage: (page: number) => string
  currentPage: number
  totalPages: number
}

export function Pagination({
  hrefForPage,
  currentPage,
  totalPages,
}: PaginationProps) {
  const isFirstPage = currentPage <= 1
  const isLastPage = currentPage >= totalPages

  return (
    <nav
      className="mt-8 flex items-center justify-center gap-2"
      aria-label="Product list pagination"
    >
      {isFirstPage ? (
        <span
          className="px-3 py-1 text-text-muted"
          aria-disabled="true"
        >
          Previous
        </span>
      ) : (
        <Link
          to={hrefForPage(currentPage - 1)}
          className="px-3 py-1 text-primary hover:text-primary-hover focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
        >
          Previous
        </Link>
      )}

      {Array.from({ length: totalPages }, (_, index) => {
        const page = index + 1
        const isCurrent = page === currentPage

        return isCurrent ? (
          <span
            key={page}
            className="min-w-8 bg-primary px-3 py-1 text-center text-white"
            aria-current="page"
          >
            {page}
          </span>
        ) : (
          <Link
            key={page}
            to={hrefForPage(page)}
            className="min-w-8 px-3 py-1 text-center text-primary hover:text-primary-hover focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
          >
            {page}
          </Link>
        )
      })}

      {isLastPage ? (
        <span
          className="px-3 py-1 text-text-muted"
          aria-disabled="true"
        >
          Next
        </span>
      ) : (
        <Link
          to={hrefForPage(currentPage + 1)}
          className="px-3 py-1 text-primary hover:text-primary-hover focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
        >
          Next
        </Link>
      )}
    </nav>
  )
}