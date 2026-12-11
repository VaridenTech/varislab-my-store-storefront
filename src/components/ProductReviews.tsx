import type { ProductDetail } from '../api/types.ts'
import {
  formatProductRating,
  formatReviewDate,
  getReviewSummaryCounts,
  type ReviewStarLevel,
} from '../rules/reviews.ts'
import { formatReviewsLabel } from '../rules/rating.ts'
import { StarRating } from './StarRating.tsx'

type ProductReviewsProps = {
  product: ProductDetail
}

const STAR_LEVELS: ReviewStarLevel[] = [5, 4, 3, 2, 1]

function getBarColor(level: ReviewStarLevel): string {
  if (level >= 4) {
    return 'bg-review-high'
  }
  if (level === 3) {
    return 'bg-review-mid'
  }
  return 'bg-review-low'
}

export function ProductReviews({ product }: ProductReviewsProps) {
  const summaryCounts = getReviewSummaryCounts(product.reviews)
  const totalReviews = product.reviews.length

  return (
    <section className="mt-12">
      <h2 className="text-xl font-bold text-text">Reviews</h2>
      <div className="mt-6 flex gap-8">
        <div className="w-1/3">
          <p className="text-[32px] font-bold text-text">
            {formatProductRating(product.rating)}
          </p>
          <StarRating rating={product.rating} />
          <p className="mt-2 text-sm text-text-muted">
            Based on {formatReviewsLabel(totalReviews)}
          </p>
          <div className="mt-4 space-y-2">
            {STAR_LEVELS.map((level) => {
              const count = summaryCounts[level]
              const widthPercent =
                totalReviews > 0 ? (count / totalReviews) * 100 : 0

              return (
                <div key={level} className="flex items-center gap-2 text-sm">
                  <span className="w-6 text-text">{level}</span>
                  <div className="h-2 flex-1 bg-rating-track">
                    <div
                      className={`h-full ${getBarColor(level)}`}
                      style={{ width: `${widthPercent}%` }}
                    />
                  </div>
                  <span className="w-6 text-right text-text-muted">{count}</span>
                </div>
              )
            })}
          </div>
        </div>

        <div className="w-2/3 space-y-4">
          {product.reviews.map((review, index) => (
            <article
              key={`${review.reviewerEmail}-${index}`}
              className="bg-surface-subtle p-4"
            >
              <div className="flex items-start gap-3">
                <div
                  className="flex size-10 items-center justify-center bg-primary text-white"
                  aria-hidden="true"
                >
                  {review.reviewerName.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-text">{review.reviewerName}</p>
                  <p className="text-sm text-text-muted">
                    {formatReviewDate(review.date)}
                  </p>
                  <div className="mt-2">
                    <StarRating rating={review.rating} />
                  </div>
                  <p className="mt-2 text-text">{review.comment}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}