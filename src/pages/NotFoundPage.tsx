import { Link } from 'react-router'
import { useEffect } from 'react'

export function NotFoundPage() {
  useEffect(() => {
    document.title = 'Page Not Found - My Store'
    return () => {
      document.title = 'My Store'
    }
  }, [])

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12 text-center">
      <h1 className="text-page-title font-bold mb-4">Page Not Found</h1>
      <Link to="/" className="text-primary hover:text-primary-hover underline focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2">
        Back to home
      </Link>
    </div>
  )
}
