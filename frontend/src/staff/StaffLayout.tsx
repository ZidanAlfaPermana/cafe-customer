import { useState } from 'react'
import { Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Coffee, Inbox, History, UtensilsCrossed, Tag, LayoutGrid, User, LogOut, Menu, X } from 'lucide-react'
import { isLoggedIn, logout } from './auth'

const NAV_ITEMS = [
  { to: '/petugas', label: 'Pesanan Masuk', end: true, Icon: Inbox },
  { to: '/petugas/riwayat', label: 'Riwayat Pesanan', Icon: History },
  { to: '/petugas/menu', label: 'Menu & Produk', Icon: UtensilsCrossed },
  { to: '/petugas/kategori', label: 'Kategori', Icon: Tag },
  { to: '/petugas/meja', label: 'Kelola Meja', Icon: LayoutGrid },
]

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
    isActive ? 'bg-[#fbe0c3] text-stone-900' : 'text-stone-200 hover:bg-white/10 hover:text-white'
  }`

export default function StaffLayout() {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  if (!isLoggedIn()) return <Navigate to="/petugas/login" replace />

  const handleLogout = () => {
    logout()
    navigate('/petugas/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-[#f6f4f5] text-stone-900 md:flex">
      <aside className="bg-[#3b2a20] text-white md:sticky md:top-0 md:flex md:h-screen md:w-64 md:shrink-0 md:flex-col">
        <div className="flex items-center justify-between px-4 py-3.5 md:border-b md:border-white/10 md:px-5 md:py-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#fbe0c3] text-[#3b2a20]">
              <Coffee className="h-4.5 w-4.5" />
            </div>
            <div className="leading-tight">
              <p className="text-base font-bold tracking-tight">Skyview Cafe</p>
              <p className="text-[11px] text-stone-300">Panel Petugas</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={open}
            className="rounded-lg p-2 text-stone-200 hover:bg-white/10 hover:text-white md:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        <div
          className={`${
            open ? 'flex' : 'hidden'
          } flex-col border-t border-white/10 px-3 py-3 md:flex md:flex-1 md:justify-between md:overflow-y-auto md:border-t-0 md:py-4`}
        >
          <nav className="flex flex-col gap-1.5">
            {NAV_ITEMS.map(({ to, label, end, Icon }) => (
              <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)} className={linkClass}>
                <Icon className="h-4.5 w-4.5 shrink-0" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="mt-4 border-t border-white/10 pt-3 md:mt-6">
            <div className="mb-2 flex items-center gap-2.5 rounded-lg bg-white/5 px-3 py-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#fbe0c3]/20 text-[#fbe0c3]">
                <User className="h-4 w-4" />
              </div>
              <div className="min-w-0 leading-tight">
                <p className="truncate text-sm font-medium text-white">Staff Cafe</p>
                <p className="truncate text-xs text-stone-300">Petugas Operasional</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-stone-200 transition-colors hover:bg-red-500/15 hover:text-red-200"
            >
              <LogOut className="h-4.5 w-4.5 shrink-0" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 border-b border-stone-200 bg-white/90 px-4 py-4 backdrop-blur md:px-6">
          <h1 className="text-xl font-bold tracking-tight text-stone-900 md:text-2xl">Halo, Staff Cafe!</h1>
          <p className="text-sm text-stone-500">Kelola pesanan dan layanan pelanggan dengan mudah</p>
        </header>
        <main className="flex-1 p-3 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}