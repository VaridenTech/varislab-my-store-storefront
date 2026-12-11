import { FaShoppingCart } from 'react-icons/fa'
import { Link, Outlet } from 'react-router'

import { useCart } from '../cart/useCart.ts'
import { ScrollToTop } from './ScrollToTop.tsx'
import { SearchBox } from './SearchBox.tsx'

export function Layout() {
  const { itemCount } = useCart()
  return (
    <div className="flex min-h-screen flex-col">
      <ScrollToTop />
      <header className="border-b border-border bg-white">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-4">
          <Link to="/" className="text-xl font-bold focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2">
            My Store
          </Link>
          <nav className="flex gap-6">
            <Link to="/" className="font-medium hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2">
              Home
            </Link>
            <Link to="/products" className="font-medium hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2">
              Products
            </Link>
          </nav>
          <div className="flex items-center gap-4">
            <SearchBox />
            <Link
              to="/cart"
              className="relative flex items-center p-2 hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
              aria-label={
                itemCount > 0 ? `Cart, ${itemCount} items` : 'Cart'
              }
            >
              <FaShoppingCart className="text-xl" />
              {itemCount > 0 ? (
                <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-danger text-xs text-white">
                  {itemCount}
                </span>
              ) : null}
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-grow">
        <Outlet />
      </main>

      <footer className="bg-footer text-white mt-auto">
        <div className="mx-auto max-w-[1200px] px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h2 className="text-xl font-bold mb-4">My Store</h2>
              <address className="not-italic text-gray-300 space-y-2">
                <p>Bangkok Thailand 10150</p>
                <p>Call Us: 123-456-7898</p>
                <p>Email Us: admin@mystore.com</p>
              </address>
            </div>
            <div>
              <h2 className="text-lg font-bold mb-4">Categories</h2>
              <ul className="space-y-2 text-gray-300">
                <li><Link to="/products?category=beauty" className="hover:text-white focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-footer">Beauty</Link></li>
                <li><Link to="/products?category=fragrances" className="hover:text-white focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-footer">Fragrances</Link></li>
                <li><Link to="/products?category=furniture" className="hover:text-white focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-footer">Furniture</Link></li>
                <li><Link to="/products?category=groceries" className="hover:text-white focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-footer">Groceries</Link></li>
                <li><Link to="/products?category=laptops" className="hover:text-white focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-footer">Laptops</Link></li>
              </ul>
            </div>
            <div>
              <h2 className="text-lg font-bold mb-4">Pages</h2>
              <ul className="space-y-2 text-gray-300">
                <li><Link to="/" className="hover:text-white focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-footer">Home</Link></li>
                <li><Link to="/products" className="hover:text-white focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-footer">Products</Link></li>
                <li><Link to="/cart" className="hover:text-white focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-footer">Cart</Link></li>
              </ul>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
