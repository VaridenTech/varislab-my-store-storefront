import type { FormEvent } from 'react'
import { FaSearch } from 'react-icons/fa'
import { useNavigate } from 'react-router'

import { searchHref } from '../rules/pagination.ts'

// The header's search box. It searches when the customer presses Enter, never while typing.
export function SearchBox() {
  const navigate = useNavigate()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const query = String(
      new FormData(event.currentTarget).get('q') ?? '',
    ).trim()
    // An empty search would ask the API for every product, so it goes nowhere.
    if (!query) {
      return
    }
    void navigate(searchHref(query))
  }

  return (
    <form role="search" onSubmit={handleSubmit} className="relative">
      <FaSearch
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-text-muted"
        aria-hidden="true"
      />
      <input
        type="search"
        name="q"
        aria-label="Search products"
        placeholder="Search products"
        autoComplete="off"
        enterKeyHint="search"
        className="h-10 w-64 rounded border border-border bg-white pl-9 pr-3 text-sm text-text placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
      />
    </form>
  )
}
