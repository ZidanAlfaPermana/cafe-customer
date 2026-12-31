import { useState } from 'react'
import { Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { isLoggedIn, logout } from './auth'

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
        isActive
            ? 'bg-[#fbe0c3] text-stone-900'
            : 'text-stone-200 hover:bg-white/10 hover:text-white'
    }`

export default function StaffLayout() {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  if (!isLoggedIn()) return <Navigate to="/petugas/login" replace />

  const close = () => setOpen(false)

  const handleLogout = () => {
    logout()
    navigate('/petugas/login')
  }

  return (
      <div className="min-h-screen bg-[#f6f4f5] text-stone-900 md:flex">
        <aside className="bg-[#3b2a20] text-white md:sticky md:top-0 md:flex md:h-screen md:w-64 md:shrink-0 md:flex-col">
          <div className="flex items-center justify-between px-4 py-3.5 md:border-b md:border-white/10 md:px-5 md:py-5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#fbe0c3] text-[#3b2a20]">
                <svg
                    className="h-4.5 w-4.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                  <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
                  <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
                  <path d="M6 2v3" />
                  <path d="M10 2v3" />
                  <path d="M14 2v3" />
                </svg>
              </div>
              <div className="leading-tight">
                <p className="text-base font-bold tracking-tight">Skyview Cafe</p>
                <p className="text-[11px] text-stone-300">Panel Petugas</p>
              </div>
            </div>

            <button
                type="button"
                onClick={() => setOpen(!open)}
                aria-label={open ? 'Tutup menu' : 'Buka menu'}
                aria-expanded={open}
                className="rounded-lg p-2 text-stone-200 transition-colors hover:bg-white/10 hover:text-white md:hidden"
            >
              {open ? (
                  <svg
                      className="h-5 w-5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                  >
                    <path d="M18 6 6 18" />
                    <path d="m6 6 12 12" />
                  </svg>
              ) : (
                  <svg
                      className="h-5 w-5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                  >
                    <path d="M4 6h16" />
                    <path d="M4 12h16" />
                    <path d="M4 18h16" />
                  </svg>
              )}
            </button>
          </div>

          <div
              className={`${
                  open ? 'flex' : 'hidden'
              } flex-col border-t border-white/10 px-3 py-3 md:flex md:flex-1 md:justify-between md:overflow-y-auto md:border-t-0 md:py-4`}
          >
            <nav className="flex flex-col gap-1.5">
              <NavLink to="/petugas" end onClick={close} className={navLinkClass}>
                <svg
                    className="h-4.5 w-4.5 shrink-0"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                  <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
                  <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
                </svg>
                <span>Pesanan Masuk</span>
              </NavLink>

              <NavLink to="/petugas/riwayat" onClick={close} className={navLinkClass}>
                <svg
                    className="h-4.5 w-4.5 shrink-0"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                  <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                  <path d="M3 3v5h5" />
                  <path d="M12 7v5l4 2" />
                </svg>
                <span>Riwayat Pesanan</span>
              </NavLink>

              <NavLink to="/petugas/menu" onClick={close} className={navLinkClass}>
                <svg
                    className="h-4.5 w-4.5 shrink-0"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                  <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
                  <path d="M7 2v20" />
                  <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
                </svg>
                <span>Menu &amp; Produk</span>
              </NavLink>

              <NavLink to="/petugas/meja" onClick={close} className={navLinkClass}>
                <svg
                    className="h-4.5 w-4.5 shrink-0"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                  <rect width="7" height="7" x="3" y="3" rx="1" />
                  <rect width="7" height="7" x="14" y="3" rx="1" />
                  <rect width="7" height="7" x="14" y="14" rx="1" />
                  <rect width="7" height="7" x="3" y="14" rx="1" />
                </svg>
                <span>Kelola Meja</span>
              </NavLink>
            </nav>

            <div className="mt-4 border-t border-white/10 pt-3 md:mt-6">
              <div className="mb-2 flex items-center gap-2.5 rounded-lg bg-white/5 px-3 py-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#fbe0c3]/20 text-[#fbe0c3]">
                  <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                  >
                    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </div>
                <div className="min-w-0 leading-tight">
                  <p className="truncate text-sm font-medium text-white">Staff Cafe</p>
                  <p className="truncate text-xs text-stone-300">Petugas Operasional</p>
                </div>
              </div>

              <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-stone-200 transition-colors cursor-pointer hover:bg-red-500/15 hover:text-red-200"
              >
                <svg
                    className="h-4.5 w-4.5 shrink-0"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" x2="9" y1="12" y2="12" />
                </svg>
                <span>Logout</span>
              </button>
            </div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-10 border-b border-stone-200 bg-white/90 px-4 py-4 backdrop-blur md:px-6">
            <h1 className="text-xl font-bold tracking-tight text-stone-900 md:text-2xl">
              Halo, Staff Cafe!
            </h1>
            <p className="text-sm text-stone-500">
              Kelola pesanan dan layanan pelanggan dengan mudah
            </p>
          </header>

          <main className="flex-1 p-3 md:p-6">
            <Outlet />
          </main>
        </div>
      </div>
  )
}