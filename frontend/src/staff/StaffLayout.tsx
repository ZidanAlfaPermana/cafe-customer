import { Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { isLoggedIn, logout } from './auth'

const link = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-4 py-3 text-sm font-semibold ${isActive ? 'bg-[#fbe0c3] text-stone-900' : 'text-white'}`

export default function StaffLayout() {
  const navigate = useNavigate()
  if (!isLoggedIn()) return <Navigate to="/petugas/login" replace />

  return (
    <div className="min-h-screen bg-[#f6f4f5] text-stone-900 md:flex">
      <aside className="flex flex-wrap gap-2 bg-[#3b2a20] p-4 md:w-60 md:flex-col">
        <p className="w-full py-3 text-center text-xl font-bold text-white">☕ Skyview Cafe</p>
        <NavLink to="/petugas" end className={link}> Pesanan Masuk</NavLink>
        <NavLink to="/petugas/riwayat" className={link}>Riwayat Pesanan</NavLink>
        <button
          onClick={() => {
            logout()
            navigate('/petugas/login')
          }}
          className="px-4 py-3 text-left text-sm text-white md:mt-auto"
        >
          Logout
        </button>
      </aside>

      <div className="flex-1">
        <header className="border-b border-stone-200 px-6 py-4">
          <h1 className="text-2xl font-bold">Halo, Staff Cafe!</h1>
          <p className="text-sm text-stone-600">Kelola pesanan dan layanan pelanggan dengan mudah</p>
        </header>
        <main className="p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
