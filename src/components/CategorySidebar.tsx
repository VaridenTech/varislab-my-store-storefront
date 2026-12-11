import { Link } from 'react-router'

import type { Category } from '../api/types.ts'
import { productsListHref } from '../rules/pagination.ts'

type CategorySidebarProps = {
  categories: Category[]
  activeSlug: string | undefined
}

export function CategorySidebar({
  categories,
  activeSlug,
}: CategorySidebarProps) {
  return (
    <nav aria-label="Product categories">
      <ul className="flex flex-col items-end gap-2 pr-8">
        {categories.map((category, index) => {
          const isActive = activeSlug
            ? category.slug === activeSlug
            : index === 0

          return (
            <li key={category.slug}>
              <Link
                to={productsListHref(category.slug, 1)}
                className={
                  isActive
                    ? 'font-bold text-primary focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2'
                    : 'text-text focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2'
                }
              >
                {category.name}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}