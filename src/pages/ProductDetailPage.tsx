import { useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { FaCartPlus } from 'react-icons/fa'

import { ApiError } from '../api/client.ts'
import { useProductDetailQuery } from '../api/products.ts'
import { ContentFrame } from '../components/ContentFrame.tsx'
import { PageTitleBar } from '../components/PageTitleBar.tsx'
import { ProductPrice } from '../components/ProductPrice.tsx'
import { ProductReviews } from '../components/ProductReviews.tsx'
import { Spinner } from '../components/Spinner.tsx'
import { StarRating } from '../components/StarRating.tsx'
import { formatReviewsLabel } from '../rules/rating.ts'
import { useCart } from '../cart/useCart.ts'
import { AddToCartModal } from '../components/AddToCartModal.tsx'

const PRODUCT_LOAD_ERROR =
  "We couldn't load this product. Please try again."

type ProductImageGalleryProps = {
  images: string[]
  title: string
}

function ProductImageGallery({ images, title }: ProductImageGalleryProps) {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const selectedImage = images[selectedImageIndex] ?? images[0]

  return (
    <div className="w-1/2">
      <div className="aspect-square w-full bg-surface-muted">
        {selectedImage ? (
          <img
            src={selectedImage}
            alt={title}
            className="size-full object-contain"
          />
        ) : null}
      </div>
      <div className="mt-4 flex gap-3">
        {images.map((image, index) => {
          const isSelected = index === selectedImageIndex
          return (
            <button
              key={image}
              type="button"
              onClick={() => setSelectedImageIndex(index)}
              className={`size-20 bg-surface-muted p-1 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ${
                isSelected ? 'ring-2 ring-primary' : 'ring-1 ring-border'
              }`}
              aria-label={`Show image ${index + 1} of ${images.length}`}
              aria-pressed={isSelected}
            >
              <img src={image} alt="" className="size-full object-contain" />
            </button>
          )
        })}
      </div>
    </div>
  )
}

function parseProductId(rawId: string | undefined): number | undefined {
  if (!rawId) {
    return undefined
  }
  const parsed = Number(rawId)
  if (!Number.isInteger(parsed) || parsed < 1) {
    return undefined
  }
  return parsed
}

export function ProductDetailPage() {
  const { id: idParam } = useParams()
  const productId = parseProductId(idParam)
  const productQuery = useProductDetailQuery(productId)
  const isNotFound =
    productId === undefined ||
    (productQuery.error instanceof ApiError && productQuery.error.status === 404)

  if (isNotFound) {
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

  const pageTitle =
    productQuery.isSuccess && productQuery.data
      ? productQuery.data.title
      : 'Product'

  const product = productQuery.data

  return (
    <>
      <PageTitleBar title={pageTitle} />
      <ContentFrame className="py-8">
        {productQuery.isPending ? (
          <Spinner label="Loading product" />
        ) : null}
        {productQuery.isError && !(productQuery.error instanceof ApiError) ? (
          <p className="text-text-muted">{PRODUCT_LOAD_ERROR}</p>
        ) : null}
        {productQuery.isError && productQuery.error instanceof ApiError &&
        productQuery.error.status !== 404 ? (
          <p className="text-text-muted">{PRODUCT_LOAD_ERROR}</p>
        ) : null}
        {product ? (
          <div className="flex gap-8">
            <ProductImageGallery
              key={product.id}
              images={product.images}
              title={product.title}
            />

            <div className="w-1/2">
              <h2 className="text-2xl font-normal text-text">{product.title}</h2>
              {product.brand?.trim() ? (
                <p className="mt-1 text-sm text-text-muted">{product.brand}</p>
              ) : null}
              <div className="mt-3 flex items-center gap-2">
                <StarRating rating={product.rating} />
                <span className="text-sm text-text-muted">
                  {formatReviewsLabel(product.reviews.length)}
                </span>
              </div>
              <ProductPrice
                price={product.price}
                discountPercentage={product.discountPercentage}
                size="detail"
              />
              <p className="mt-4 text-text">{product.description}</p>
              <div className="mt-6">
                <h2 className="text-base font-bold text-text">Product Info:</h2>
                <ul className="mt-2 space-y-1 text-text">
                  <li>SKU: {product.sku}</li>
                  <li>Quantity: {product.stock} left</li>
                  <li>Stock Status: {product.availabilityStatus}</li>
                </ul>
              </div>

              <div className="mt-8">
                <AddToCartButton product={product} />
              </div>
              <div className="mt-6">
                <h2 className="text-base font-bold text-text">
                  Delivery Details:
                </h2>
                <ul className="mt-2 space-y-1 text-text">
                  <li>{product.shippingInformation}</li>
                  <li>{product.warrantyInformation}</li>
                </ul>
              </div>
            </div>
          </div>
        ) : null}
        {product ? <ProductReviews product={product} /> : null}
      </ContentFrame>
    </>
  )
}

type AddToCartButtonProps = {
  product: NonNullable<ReturnType<typeof useProductDetailQuery>['data']>
}

function AddToCartButton({ product }: AddToCartButtonProps) {
  const { addItem, getItemQuantity } = useCart()
  const [modalOpen, setModalOpen] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const quantityInCart = getItemQuantity(product.id)
  const disabled = product.stock <= 0 || quantityInCart >= product.stock

  function handleAdd() {
    if (disabled) {
      return
    }
    addItem({
      id: product.id,
      title: product.title,
      thumbnail: product.thumbnail,
      price: product.price,
      discountPercentage: product.discountPercentage,
      stock: product.stock,
    })
    setModalOpen(true)
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        disabled={disabled}
        onClick={handleAdd}
        className="flex items-center gap-2 bg-primary px-6 py-2 text-white hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
      >
        <FaCartPlus aria-hidden />
        Add To Cart
      </button>
      <AddToCartModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        returnFocusRef={buttonRef}
      />
    </>
  )
}
