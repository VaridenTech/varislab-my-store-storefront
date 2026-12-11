import { useEffect, useRef } from 'react'
import { FaTimes } from 'react-icons/fa'

type AddToCartModalProps = {
  isOpen: boolean
  onClose: () => void
  returnFocusRef: React.RefObject<HTMLButtonElement | null>
}

export function AddToCartModal({
  isOpen,
  onClose,
  returnFocusRef,
}: AddToCartModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!isOpen) {
      return
    }
    closeRef.current?.focus()

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen, onClose])

  useEffect(() => {
    if (isOpen) {
      return
    }
    returnFocusRef.current?.focus()
  }, [isOpen, returnFocusRef])

  if (!isOpen) {
    return null
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          onClose()
        }
      }}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-modal-title"
        className="relative w-full max-w-md bg-white p-8 text-center"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          ref={closeRef}
          onClick={onClose}
          className="absolute right-3 top-3 text-text-muted hover:text-text focus:outline-none focus:ring-2 focus:ring-primary"
          aria-label="Close dialog"
        >
          <FaTimes />
        </button>
        <h2 id="cart-modal-title" className="text-xl font-bold text-text">
          Product Added to Cart
        </h2>
        <p className="mt-2 text-text-muted">
          The product has been successfully added to your cart!
        </p>
        <button
          type="button"
          onClick={onClose}
          className="mt-6 bg-primary px-6 py-2 text-white hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
        >
          Close
        </button>
      </div>
    </div>
  )
}