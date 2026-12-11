import { Link } from 'react-router'

import type { ProductListItem } from '../api/types.ts'
import { formatReviewCount } from '../rules/rating.ts'
import { ProductPrice } from './ProductPrice.tsx'
import { StarRating } from './StarRating.tsx'

type ProductCardProps = {
  product: ProductListItem
}

export function ProductCard({ product }: ProductCardProps) {
  const brand = product.brand?.trim()
  const reviewCount = product.reviews?.length ?? 0

  return (
    <Link
      to={`/products/${product.id}`}
      className="flex flex-col focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
    >
      <article className="flex flex-col">
        <div className="aspect-square w-full bg-surface-muted">
          <img
            src={product.thumbnail}
            alt={product.title}
            className="size-full object-contain"
          />
        </div>
        <h2 className="mt-3 text-base font-normal text-text">{product.title}</h2>
        {brand ? (
          <p className="mt-1 text-sm text-text-muted">{brand}</p>
        ) : null}
        <div className="mt-2 flex items-center gap-2">
          <StarRating rating={product.rating} />
          <span className="text-sm text-text-muted">
            {formatReviewCount(reviewCount)}
          </span>
        </div>
        <ProductPrice
          price={product.price}
          discountPercentage={product.discountPercentage}
        />
      </article>
    </Link>
  )
}