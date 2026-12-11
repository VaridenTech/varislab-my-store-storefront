import { FaStar } from 'react-icons/fa'

import { getFilledStarCount } from '../rules/rating.ts'

type StarRatingProps = {
  rating: number
}

export function StarRating({ rating }: StarRatingProps) {
  const filledStars = getFilledStarCount(rating)

  return (
    <div
      className="flex items-center gap-0.5"
      role="img"
      aria-label={`Rated ${filledStars} out of 5`}
    >
      {Array.from({ length: 5 }, (_, index) => (
        <FaStar
          key={index}
          className={index < filledStars ? 'text-star' : 'text-rating-track'}
          aria-hidden="true"
        />
      ))}
    </div>
  )
}