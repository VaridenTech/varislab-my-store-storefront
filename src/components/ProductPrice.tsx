import { formatPrice } from '../rules/format.ts'
import {
  formatDiscountLabel,
  getOriginalPrice,
  shouldShowDiscount,
} from '../rules/pricing.ts'

type ProductPriceProps = {
  price: number
  discountPercentage: number
  size?: 'card' | 'detail'
}

export function ProductPrice({
  price,
  discountPercentage,
  size = 'card',
}: ProductPriceProps) {
  const showDiscount = shouldShowDiscount(discountPercentage)
  const priceClass = size === 'detail' ? 'text-[32px]' : 'text-xl'

  return (
    <div className="mt-2">
      <p className={`${priceClass} text-primary`}>{formatPrice(price)}</p>
      {showDiscount ? (
        <p className="mt-1 flex items-center gap-2 text-sm">
          <span className="text-text-muted line-through">
            {formatPrice(getOriginalPrice(price, discountPercentage))}
          </span>
          <span className="text-primary">
            {formatDiscountLabel(discountPercentage)}
          </span>
        </p>
      ) : null}
    </div>
  )
}