import { createBrowserRouter } from 'react-router-dom'
import Placeholder from './components/Placeholder'
import MenuPage from './pages/MenuPage'

export const router = createBrowserRouter([
  { path: '/', element: <Placeholder title="Scan QR di meja untuk mulai" /> },
  { path: '/m/:tableCode', element: <Placeholder title="Welcome" /> },
  { path: '/menu', element: <MenuPage /> },
  { path: '/menu/:id', element: <Placeholder title="Detail produk" /> },
  { path: '/keranjang', element: <Placeholder title="Keranjang" /> },
  { path: '/checkout', element: <Placeholder title="Checkout" /> },
  { path: '/pesanan/:nomor/berhasil', element: <Placeholder title="Order Placed" /> },
  { path: '/pesanan/:nomor', element: <Placeholder title="Status pesanan" /> },
])