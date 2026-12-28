import { createBrowserRouter } from 'react-router-dom'
import Placeholder from './components/Placeholder'
import MenuPage from './pages/MenuPage'
import ProductDetailPage from './pages/ProductDetailPage'
import CartPage from './pages/CartPage'
import CheckoutPage from './pages/CheckoutPage'

export const router = createBrowserRouter([
  { path: '/', element: <Placeholder title="Scan QR di meja untuk mulai" /> },
  { path: '/m/:tableCode', element: <Placeholder title="Welcome" /> },
  { path: '/menu', element: <MenuPage /> },
  { path: '/menu/:id', element: <ProductDetailPage /> },
  { path: '/keranjang', element: <CartPage /> },
  { path: '/checkout', element: <CheckoutPage /> },
  { path: '/pesanan/:nomor/berhasil', element: <Placeholder title="Order Placed" /> },
  { path: '/pesanan/:nomor', element: <Placeholder title="Status pesanan" /> },
])