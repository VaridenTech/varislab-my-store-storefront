import { useEffect, useState } from 'react'
import {
  FaBolt,
  FaBullhorn,
  FaRegClock,
  FaRegCreditCard,
  FaTruck,
} from 'react-icons/fa'

import {
  useDealsProductsQuery,
  useProductCategoriesQuery,
  useProductsByCategoryQuery,
} from '../api/products.ts'
import { ContentFrame } from '../components/ContentFrame.tsx'
import { HomeBanner } from '../components/HomeBanner.tsx'
import { LoadError } from '../components/LoadError.tsx'
import { ProductCard } from '../components/ProductCard.tsx'
import { Spinner } from '../components/Spinner.tsx'
import {
  formatCountdown,
  getCountdownParts,
  getNextMidnight,
} from '../rules/countdown.ts'

const FEATURES = [
  { icon: FaTruck, title: 'Free Shipping', text: 'Free Shipping World Wide' },
  { icon: FaRegClock, title: '24 X 7 service', text: 'Online service for 24 X 7' },
  {
    icon: FaBullhorn,
    title: 'Festival offer',
    text: 'New online special festival offer',
  },
  {
    icon: FaRegCreditCard,
    title: 'Online payment',
    text: 'New online special festival offer',
  },
] as const

function DealsCountdown() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(id)
  }, [])

  return (
    <div
      role="timer"
      aria-label="Time left for deals of the day"
      className="border border-dashed border-primary bg-countdown-surface px-6 py-2 text-lg text-text"
    >
      {formatCountdown(getCountdownParts(now, getNextMidnight(now)))}
    </div>
  )
}

function PromoImage({ src, alt, fill }: { src: string; alt: string; fill?: boolean }) {
  return (
    <div className={`overflow-hidden ${fill ? 'relative min-h-0 flex-1' : ''}`}>
      <img
        src={src}
        alt={alt}
        className={`w-full transition-transform duration-300 hover:scale-105 ${
          fill ? 'absolute inset-0 h-full object-cover' : ''
        }`}
      />
    </div>
  )
}

export function HomePage() {
  const categoriesQuery = useProductCategoriesQuery()
  const dealsQuery = useDealsProductsQuery()
  const [selectedSlug, setSelectedSlug] = useState<string | undefined>()
  const activeSlug = selectedSlug ?? categoriesQuery.data?.[0]?.slug
  const samplesQuery = useProductsByCategoryQuery(activeSlug, 12, 0)

  return (
    <ContentFrame className="space-y-10 py-6">
      <HomeBanner />

      <section className="grid grid-cols-4 gap-6" aria-label="Why shop with us">
        {FEATURES.map(({ icon: Icon, title, text }) => (
          <article
            key={title}
            className="flex items-center gap-4 bg-surface-muted p-5"
          >
            <Icon className="shrink-0 text-[32px] text-primary" aria-hidden="true" />
            <div>
              <h2 className="text-lg font-bold text-text">{title}</h2>
              <p className="text-sm text-text-muted">{text}</p>
            </div>
          </article>
        ))}
      </section>

      <section>
        <div className="flex items-center gap-4">
          <h2 className="flex items-center gap-2 text-2xl font-bold uppercase">
            <FaBolt aria-hidden="true" />
            Deals of the day
          </h2>
          <DealsCountdown />
        </div>
        <div className="mt-6">
          {dealsQuery.isPending ? <Spinner label="Loading deals" /> : null}
          {dealsQuery.isError ? <LoadError /> : null}
          {dealsQuery.isSuccess ? (
            <div className="grid grid-cols-5 gap-6">
              {dealsQuery.data.products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : null}
        </div>
      </section>

      {/* Column widths follow the widths of the promo images, so all three columns end up the same height. */}
      <section
        className="grid grid-cols-[506fr_399fr_294fr] gap-6"
        aria-label="Promotions"
      >
        <PromoImage src="/images/deals/01.png" alt="Luxury Collection promotion" />
        <div className="flex flex-col gap-6">
          <PromoImage src="/images/deals/02.png" alt="Headphone promotion" fill />
          <PromoImage src="/images/deals/03.png" alt="Earphone promotion" fill />
        </div>
        <div className="flex flex-col">
          <PromoImage src="/images/deals/04.png" alt="Smart iPad promotion" fill />
        </div>
      </section>

      {categoriesQuery.isError ? (
        <LoadError />
      ) : (
        <section className="flex gap-8">
          <nav aria-label="Home category selector" className="w-48 shrink-0">
            {categoriesQuery.isPending ? (
              <Spinner label="Loading categories" />
            ) : null}
            <ul className="flex flex-col items-end gap-2 pr-8">
              {categoriesQuery.data?.map((category) => (
                <li key={category.slug}>
                  <button
                    type="button"
                    aria-pressed={category.slug === activeSlug}
                    onClick={() => setSelectedSlug(category.slug)}
                    className={`cursor-pointer text-right focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ${
                      category.slug === activeSlug
                        ? 'font-bold text-primary'
                        : 'text-text'
                    }`}
                  >
                    {category.name}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
          <div className="min-w-0 flex-1">
            {samplesQuery.isPending ? (
              <Spinner label="Loading sample products" />
            ) : null}
            {samplesQuery.isError ? <LoadError /> : null}
            {samplesQuery.isSuccess ? (
              <div className="grid grid-cols-4 gap-6">
                {samplesQuery.data.products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : null}
          </div>
        </section>
      )}

      <img
        src="/images/banners/03.png"
        alt="Photography Workshop promotion"
        className="w-full"
      />
    </ContentFrame>
  )
}
