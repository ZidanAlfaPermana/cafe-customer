import { createBrowserRouter, Navigate } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import RouteErrorPage from './pages/RouteErrorPage'

const MenuPage = lazy(() => import('./pages/MenuPage'))
const ProductDetailPage = lazy(
  () => import('./pages/ProductDetailPage'),
)
const CartPage = lazy(() => import('./pages/CartPage'))
const CheckoutPage = lazy(
  () => import('./pages/CheckoutPage'),
)
const OrderPlacedPage = lazy(
  () => import('./pages/OrderPlacedPage'),
)
const OrderStatusPage = lazy(
  () => import('./pages/OrderStatusPage'),
)
const WelcomePage = lazy(
  () => import('./pages/WelcomePage'),
)
const CheckOrderPage = lazy(
  () => import('./pages/MyOrdersPage'),
)

const StaffLayout = lazy(
  () => import('./staff/StaffLayout'),
)
const LoginPage = lazy(
  () => import('./staff/pages/LoginPage'),
)
const OrdersPage = lazy(
  () => import('./staff/pages/OrdersPage'),
)
const OrderHistoryPage = lazy(
  () => import('./staff/pages/OrderHistoryPage'),
)
const MenuManagePage = lazy(
  () => import('./staff/pages/MenuManagePage'),
)
const TablesPage = lazy(
  () => import('./staff/pages/TablesPage'),
)
const MenuFormPage = lazy(
  () => import('./staff/pages/MenuFormPage'),
)
const CategoriesPage = lazy(
  () => import('./staff/pages/CategoriesPage'),
)

function PageLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f8f3eb]">
      <p className="text-stone-600">
        Memuat halaman...
      </p>
    </div>
  )
}

function lazyElement(
  element: React.ReactNode,
) {
  return (
    <Suspense fallback={<PageLoader />}>
      {element}
    </Suspense>
  )
}

export const router = createBrowserRouter([
  {
    errorElement: <RouteErrorPage />,
    children: [
      {
        path: '/',
        element: <Navigate to="/m/12" replace />,
      },
      {
        path: '/m/:tableCode',
        element: lazyElement(<WelcomePage />),
      },
      {
        path: '/menu',
        element: lazyElement(<MenuPage />),
      },
      {
        path: '/menu/:id',
        element: lazyElement(<ProductDetailPage />),
      },
      {
        path: '/keranjang',
        element: lazyElement(<CartPage />),
      },
      {
        path: '/checkout',
        element: lazyElement(<CheckoutPage />),
      },
      {
        path: '/cek-pesanan',
        element: lazyElement(<CheckOrderPage />),
      },
      {
        path: '/pesanan/:nomor/berhasil',
        element: lazyElement(<OrderPlacedPage />),
      },
      {
        path: '/pesanan/:nomor',
        element: lazyElement(<OrderStatusPage />),
      },
      {
        path: '/petugas/login',
        element: lazyElement(<LoginPage />),
      },
      {
        path: '/petugas',
        element: lazyElement(<StaffLayout />),
        children: [
          {
            index: true,
            element: lazyElement(<OrdersPage />),
          },
          {
            path: 'riwayat',
            element: lazyElement(<OrderHistoryPage />),
          },
          {
            path: 'menu',
            element: lazyElement(<MenuManagePage />),
          },
          {
            path: 'menu/tambah',
            element: lazyElement(<MenuFormPage />),
          },
          {
            path: 'menu/:id/edit',
            element: lazyElement(<MenuFormPage />),
          },
          {
            path: 'meja',
            element: lazyElement(<TablesPage />),
          },
          {
            path: 'kategori',
            element: lazyElement(<CategoriesPage />),
          },
        ],
      },
      {
        path: '*',
        element: <RouteErrorPage />,
      },
    ],
  },
])