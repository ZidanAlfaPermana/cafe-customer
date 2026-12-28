import { createBrowserRouter, Navigate } from 'react-router-dom'
import MenuPage from './pages/MenuPage'
import ProductDetailPage from './pages/ProductDetailPage'
import CartPage from './pages/CartPage'
import CheckoutPage from './pages/CheckoutPage'
import OrderPlacedPage from './pages/OrderPlacedPage'
import OrderStatusPage from './pages/OrderStatusPage'
import StaffLayout from './staff/StaffLayout'
import LoginPage from './staff/pages/LoginPage'
import OrdersPage from './staff/pages/OrdersPage'
import WelcomePage from './pages/WelcomePage'
import MenuManagePage from './staff/pages/MenuManagePage'


export const router = createBrowserRouter([
 { path: '/', element: <Navigate to="/m/12" replace /> },
  { path: '/m/:tableCode', element: <WelcomePage /> },
  { path: '/menu', element: <MenuPage /> },
  { path: '/menu/:id', element: <ProductDetailPage /> },
  { path: '/keranjang', element: <CartPage /> },
  { path: '/checkout', element: <CheckoutPage /> },
  { path: '/pesanan/:nomor/berhasil', element: <OrderPlacedPage /> },
  { path: '/pesanan/:nomor', element: <OrderStatusPage /> },
  { path: '/petugas/login', element: <LoginPage /> },
  {
    path: '/petugas',
    element: <StaffLayout />,
    children: [
      { index: true, element: <OrdersPage /> },
      { path: 'riwayat', element: <OrdersPage history /> },
    ],
  },
  { path: '/petugas/menu', element: <MenuManagePage /> },
])