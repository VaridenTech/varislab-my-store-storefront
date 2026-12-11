import { Link } from 'react-router'
import { FaMinus, FaPlus, FaTrash } from 'react-icons/fa'

import { useCart } from '../cart/useCart.ts'
import { ContentFrame } from '../components/ContentFrame.tsx'
import { PageTitleBar } from '../components/PageTitleBar.tsx'
import { ProductPrice } from '../components/ProductPrice.tsx'
import { formatPrice } from '../rules/format.ts'
import {
  formatYouSave,
  getCartSubtotalCents,
  fromCents,
  getLineTotalCents,
} from '../rules/money.ts'
import { shouldShowDiscount } from '../rules/pricing.ts'

export function CartPage() {
  const { state, dispatch } = useCart()
  const items = state.items
  const subtotalCents = getCartSubtotalCents(items)
  const subtotal = fromCents(subtotalCents)

  if (items.length === 0) {
    return (
      <>
        <PageTitleBar title="Cart" />
        <ContentFrame className="py-12 text-center">
          <h2 className="text-2xl font-bold">Your Cart is Empty</h2>
          <p className="mt-2 text-text-muted">
            You haven&apos;t added any items to your cart yet.
          </p>
        </ContentFrame>
      </>
    )
  }

  return (
    <>
      <PageTitleBar title="Cart" />
      <ContentFrame className="py-8">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="pb-3">Action</th>
                <th className="pb-3">Image</th>
                <th className="pb-3">Product Name</th>
                <th className="pb-3">Price</th>
                <th className="pb-3">Quantity</th>
                <th className="pb-3">Total</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const lineTotal = fromCents(
                  getLineTotalCents(item.price, item.quantity),
                )
                return (
                  <tr key={item.id} className="border-b border-border">
                    <td className="py-4">
                      <button
                        type="button"
                        aria-label={`Remove ${item.title}`}
                        onClick={() => dispatch({ type: 'REMOVE', id: item.id })}
                        className="text-danger focus:outline-none focus:ring-2 focus:ring-primary"
                      >
                        <FaTrash />
                      </button>
                    </td>
                    <td className="py-4">
                      <div className="size-16 bg-surface-muted">
                        <img
                          src={item.thumbnail}
                          alt=""
                          className="size-full object-contain"
                        />
                      </div>
                    </td>
                    <td className="py-4">{item.title}</td>
                    <td className="py-4">
                      <ProductPrice
                        price={item.price}
                        discountPercentage={item.discountPercentage}
                      />
                      {shouldShowDiscount(item.discountPercentage) ? (
                        <p className="mt-1 text-sm text-text-muted">
                          {formatYouSave(item.price, item.discountPercentage)}
                        </p>
                      ) : null}
                    </td>
                    <td className="py-4">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${item.title}`}
                          disabled={item.quantity <= 1}
                          onClick={() =>
                            dispatch({ type: 'DECREMENT', id: item.id })
                          }
                          className="disabled:opacity-40 focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                          <FaMinus />
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${item.title}`}
                          disabled={item.quantity >= item.stock}
                          onClick={() =>
                            dispatch({ type: 'INCREMENT', id: item.id })
                          }
                          className="disabled:opacity-40 focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                          <FaPlus />
                        </button>
                      </div>
                    </td>
                    <td className="py-4 text-primary">
                      {formatPrice(lineTotal)}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <div className="mt-6 flex flex-col items-end gap-4">
          <p className="text-lg">
            Total Price:{' '}
            <span className="font-bold text-primary">{formatPrice(subtotal)}</span>
          </p>
          <Link
            to="/checkout"
            className="bg-primary px-8 py-2 text-white hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
          >
            Checkout
          </Link>
        </div>
      </ContentFrame>
    </>
  )
}
