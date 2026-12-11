import { useEffect, useState } from 'react'
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa'

const SLIDES = [
  { src: '/images/banners/01.png', alt: 'Summer sale banner one' },
  { src: '/images/banners/02.png', alt: 'Summer sale banner two' },
]

export function HomeBanner() {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % SLIDES.length)
    }, 3000)
    return () => window.clearInterval(timer)
  }, [index])

  function goTo(next: number) {
    setIndex((next + SLIDES.length) % SLIDES.length)
  }

  return (
    <div className="relative w-full overflow-hidden">
      <img
        src={SLIDES[index]!.src}
        alt={SLIDES[index]!.alt}
        className="w-full object-cover"
      />
      <button
        type="button"
        aria-label="Previous banner slide"
        onClick={() => goTo(index - 1)}
        className="absolute left-3 top-1/2 -translate-y-1/2 cursor-pointer p-2 text-3xl text-primary hover:text-primary-hover focus:outline-none focus:ring-2 focus:ring-primary"
      >
        <FaChevronLeft aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label="Next banner slide"
        onClick={() => goTo(index + 1)}
        className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer p-2 text-3xl text-primary hover:text-primary-hover focus:outline-none focus:ring-2 focus:ring-primary"
      >
        <FaChevronRight aria-hidden="true" />
      </button>
      <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2">
        {SLIDES.map((_, dot) => (
          <button
            key={dot}
            type="button"
            aria-label={`Go to banner slide ${dot + 1}`}
            onClick={() => goTo(dot)}
            className={`size-2.5 cursor-pointer rounded-full ${dot === index ? 'bg-primary' : 'bg-text-muted/50'} focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2`}
          />
        ))}
      </div>
    </div>
  )
}
