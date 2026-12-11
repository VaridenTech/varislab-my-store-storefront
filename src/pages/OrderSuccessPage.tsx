import { Navigate, useLocation } from 'react-router'
import { FaCheckCircle } from 'react-icons/fa'

import { ContentFrame } from '../components/ContentFrame.tsx'
import { PageTitleBar } from '../components/PageTitleBar.tsx'

type OrderLocationState = {
  orderPlaced?: boolean
}

export function OrderSuccessPage() {
  const location = useLocation()
  const state = location.state as OrderLocationState | null
  if (!state?.orderPlaced) {
    return <Navigate to="/" replace />
  }

  return (
    <>
      <PageTitleBar title="Order Success" />
      <ContentFrame className="py-16 text-center">
        <FaCheckCircle className="mx-auto text-5xl text-primary" aria-hidden />
        <h1 className="mt-6 text-3xl font-bold uppercase text-text">
          ORDER PLACED SUCCESSFULLY!
        </h1>
        <p className="mt-4 text-text-muted">
          Your order has been successfully placed and is on its way.
        </p>
      </ContentFrame>
    </>
  )
}
