import { useState } from 'react'
import { Link, Navigate } from 'react-router'

import { usePlaceOrderMutation } from '../api/orders.ts'
import { useCart } from '../cart/useCart.ts'
import { ContentFrame } from '../components/ContentFrame.tsx'
import { PageTitleBar } from '../components/PageTitleBar.tsx'
import { formatPrice } from '../rules/format.ts'
import {
  type AddressErrors,
  type AddressFields,
  hasAddressErrors,
  validateAddressFields,
} from '../rules/address.ts'
import {
  DELIVERY_OPTIONS,
  type DeliveryKey,
  fromCents,
  getCartSubtotalCents,
  getCheckoutTotalCents,
} from '../rules/money.ts'
import { buildPlaceOrderPayload } from '../rules/order.ts'

const PAYMENT_OPTIONS = [
  {
    id: 'cod',
    label: 'Cash on Delivery',
    description: 'Pay cash when your order is delivered.',
  },
  {
    id: 'bank',
    label: 'Bank Transfer',
    description: 'Pay directly from your bank account.',
  },
] as const

export function CheckoutPage() {
  const { state, dispatch } = useCart()
  const placeOrder = usePlaceOrderMutation()

  const [fields, setFields] = useState<AddressFields>({
    address: '',
    email: '',
    phone: '',
  })
  const [savedAddress, setSavedAddress] = useState<AddressFields | null>(null)
  const [fieldErrors, setFieldErrors] = useState<AddressErrors>({})
  const [showErrors, setShowErrors] = useState(false)
  const [delivery, setDelivery] = useState<DeliveryKey>('standard')
  const [payment, setPayment] = useState<(typeof PAYMENT_OPTIONS)[number]['id']>(
    'cod',
  )
  const [orderError, setOrderError] = useState(false)
  const [orderPlaced, setOrderPlaced] = useState(false)

  // This check must come before the empty-cart check: placing an order empties
  // the cart, and the customer must land on the success page, not the cart page.
  if (orderPlaced) {
    return <Navigate to="/order-success" replace state={{ orderPlaced: true }} />
  }

  if (state.items.length === 0) {
    return <Navigate to="/cart" replace />
  }

  const subtotalCents = getCartSubtotalCents(state.items)
  const { shippingCents, totalCents } = getCheckoutTotalCents(
    subtotalCents,
    delivery,
  )
  const subtotal = fromCents(subtotalCents)
  const shipping = fromCents(shippingCents)
  const total = fromCents(totalCents)

  const canPlaceOrder = Boolean(savedAddress) && !placeOrder.isPending

  function updateField<K extends keyof AddressFields>(
    key: K,
    value: AddressFields[K],
  ) {
    const next = { ...fields, [key]: value }
    setFields(next)
    if (showErrors) {
      setFieldErrors(validateAddressFields(next))
    }
  }

  function handleSubmitAddress(event: React.FormEvent) {
    event.preventDefault()
    const errors = validateAddressFields(fields)
    setFieldErrors(errors)
    setShowErrors(true)
    if (!hasAddressErrors(errors)) {
      setSavedAddress(fields)
    }
  }

  async function handlePlaceOrder() {
    if (!savedAddress) {
      return
    }
    setOrderError(false)
    try {
      const payload = buildPlaceOrderPayload(state.items, savedAddress)
      await placeOrder.mutateAsync(payload)
      setOrderPlaced(true)
      dispatch({ type: 'CLEAR' })
    } catch {
      setOrderError(true)
    }
  }

  return (
    <>
      <PageTitleBar title="Checkout" />
      <ContentFrame className="py-8">
        <div className="flex flex-col gap-8 lg:flex-row">
          <div className="flex-1 space-y-6 lg:w-3/5">
            <section className="bg-surface-card p-6">
              <h2 className="text-lg font-bold">Shipping Address</h2>
              {savedAddress ? (
                <SavedAddressDisplay address={savedAddress} />
              ) : null}
              <form noValidate onSubmit={handleSubmitAddress} className="mt-4 space-y-4">
                <div>
                  <label htmlFor="address" className="block text-sm font-medium">
                    Address
                  </label>
                  <input
                    id="address"
                    value={fields.address}
                    onChange={(e) => updateField('address', e.target.value)}
                    className="mt-1 w-full border border-border p-2"
                    aria-describedby={fieldErrors.address ? 'address-error' : undefined}
                  />
                  {fieldErrors.address ? (
                    <p id="address-error" className="mt-1 text-sm text-danger">
                      {fieldErrors.address}
                    </p>
                  ) : null}
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium">
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={fields.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    className="mt-1 w-full border border-border p-2"
                    aria-describedby={fieldErrors.email ? 'email-error' : undefined}
                  />
                  {fieldErrors.email ? (
                    <p id="email-error" className="mt-1 text-sm text-danger">
                      {fieldErrors.email}
                    </p>
                  ) : null}
                </div>
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium">
                    Phone Number
                  </label>
                  <input
                    id="phone"
                    value={fields.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    className="mt-1 w-full border border-border p-2"
                    aria-describedby={fieldErrors.phone ? 'phone-error' : undefined}
                  />
                  {fieldErrors.phone ? (
                    <p id="phone-error" className="mt-1 text-sm text-danger">
                      {fieldErrors.phone}
                    </p>
                  ) : null}
                </div>
                <button
                  type="submit"
                  className="bg-primary px-6 py-2 text-white hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  Submit
                </button>
              </form>
            </section>

            <section className="bg-surface-card p-6">
              <h2 className="text-lg font-bold">Delivery Options</h2>
              <fieldset className="mt-4 space-y-3">
                {(Object.keys(DELIVERY_OPTIONS) as DeliveryKey[]).map((key) => {
                  const option = DELIVERY_OPTIONS[key]
                  return (
                    <label key={key} className="flex cursor-pointer gap-2">
                      <input
                        type="radio"
                        name="delivery"
                        checked={delivery === key}
                        onChange={() => setDelivery(key)}
                      />
                      <span>
                        {option.label} | {option.description} |{' '}
                        {formatPrice(option.fee)}
                      </span>
                    </label>
                  )
                })}
              </fieldset>
            </section>

            <section className="bg-surface-card p-6">
              <h2 className="text-lg font-bold">Payment Options</h2>
              <fieldset className="mt-4 space-y-3">
                {PAYMENT_OPTIONS.map((option) => (
                  <label key={option.id} className="flex cursor-pointer gap-2">
                    <input
                      type="radio"
                      name="payment"
                      checked={payment === option.id}
                      onChange={() => setPayment(option.id)}
                    />
                    <span>
                      {option.label} — {option.description}
                    </span>
                  </label>
                ))}
              </fieldset>
            </section>
          </div>

          <div className="space-y-6 lg:w-2/5">
            <section className="bg-surface-card p-6">
              <h2 className="text-lg font-bold">Summary Order</h2>
              <p className="mt-2 text-sm text-text-muted">
                For a better experience, verify your goods and choose your shipping option.
              </p>
              <ul className="mt-4 space-y-3">
                {state.items.map((item) => (
                  <li key={item.id} className="flex gap-3">
                    <img
                      src={item.thumbnail}
                      alt=""
                      className="size-12 object-contain"
                    />
                    <div>
                      <p>{item.title}</p>
                      <p className="text-primary">
                        {formatPrice(item.price)} X {item.quantity}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            <section className="bg-surface-card p-6">
              <h2 className="text-lg font-bold">Billing Summary</h2>
              <dl className="mt-4 space-y-2">
                <div className="flex justify-between">
                  <dt>Sub Total</dt>
                  <dd>{formatPrice(subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Shipping</dt>
                  <dd>{formatPrice(shipping)}</dd>
                </div>
                <div className="flex justify-between text-primary">
                  <dt>Total</dt>
                  <dd>{formatPrice(total)}</dd>
                </div>
              </dl>
              <button
                type="button"
                disabled={!canPlaceOrder}
                onClick={() => void handlePlaceOrder()}
                className="mt-6 w-full bg-primary py-3 text-white hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-primary"
              >
                Place Order
              </button>
              {orderError ? (
                <p className="mt-2 text-danger">
                  We couldn&apos;t place your order. Please try again.
                </p>
              ) : null}
            </section>
          </div>
        </div>
        <Link to="/cart" className="mt-8 inline-block text-primary">
          Back to cart
        </Link>
      </ContentFrame>
    </>
  )
}

function SavedAddressDisplay({ address }: { address: AddressFields }) {
  return (
    <div className="mt-4 text-sm text-text-muted">
      <p>Address : {address.address}</p>
      <p>email : {address.email}</p>
      <p>phone : {address.phone}</p>
    </div>
  )
}
