import { useState } from 'react'
import { Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { isLoggedIn, logout } from './auth'

const link = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-4 py-3 text-sm font-semibold ${isActive ? 'bg-[#fbe0c3] text-stone-900' : 'text-white'}`

export default function StaffLayout() {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  if (!isLoggedIn()) return <Navigate to="/petugas/login" replace />

  const close = () => setOpen(false)

  return (
    <div className="min-h-screen bg-[#f6f4f5] text-stone-900 md:flex">
      <aside className="bg-[#3b2a20] p-3 md:w-60 md:shrink-0">
        <div className="flex items-center justify-between">
          <p className="text-lg font-bold text-white md:py-3">☕ Skyview Cafe</p>
          <button onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open} className="px-3 text-2xl text-white md:hidden">
            {open ? '✕' : '☰'}
          </button>
        </div>
        <nav className={`${open ? 'flex' : 'hidden'} mt-2 flex-col gap-2 md:flex`}>
          <NavLink to="/petugas" end onClick={close} className={link}> Pesanan Masuk</NavLink>
          <NavLink to="/petugas/riwayat" onClick={close} className={link}> Riwayat Pesanan</NavLink>
          <NavLink to="/petugas/menu" onClick={close} className={link}> Menu & Produk</NavLink>
          <NavLink to="/petugas/meja" onClick={close} className={link}> Kelola Meja</NavLink>
          <button onClick={() => { logout(); navigate('/petugas/login') }} className="px-4 py-3 text-left text-sm text-white">
             Logout
          </button>
        </nav>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="border-b border-stone-200 px-4 py-4 md:px-6">
          <h1 className="text-xl font-bold md:text-2xl">Halo, Staff Cafe!</h1>
          <p className="text-sm text-stone-600">Kelola pesanan dan layanan pelanggan dengan mudah</p>
        </header>
        <main className="p-3 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}