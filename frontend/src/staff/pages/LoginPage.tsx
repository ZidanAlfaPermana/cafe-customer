import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { login } from '../auth'
import { ApiError } from '../../api/client'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const inputClass = (hasError: boolean) =>
    `w-full rounded-xl border bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 outline-none transition focus:bg-white focus:ring-2 ${
        hasError
            ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
            : 'border-stone-300 focus:border-[#603a1f] focus:ring-[#fbe0c3]'
    }`

export default function LoginPage() {
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [emailError, setEmailError] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  function validate(email: string, password: string) {
    const nextEmailError = !email.trim()
        ? 'Email wajib diisi.'
        : !EMAIL_REGEX.test(email)
            ? 'Format email tidak valid.'
            : ''

    const nextPasswordError = !password
        ? 'Kata sandi wajib diisi.'
        : password.length < 6
            ? 'Kata sandi minimal 6 karakter.'
            : ''

    setEmailError(nextEmailError)
    setPasswordError(nextPasswordError)
    return !nextEmailError && !nextPasswordError
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')

    const data = new FormData(e.currentTarget)
    const email = String(data.get('email') ?? '')
    const password = String(data.get('password') ?? '')

    if (!validate(email, password)) return

    setLoading(true)
    try {
      await login(email, password)
      navigate('/petugas', { replace: true })
    } catch (err) {
      const status = err instanceof ApiError ? err.status : -1
      setError(
          [400, 401, 404].includes(status)
              ? 'Email atau kata sandi salah.'
              : 'Login gagal. Silakan coba beberapa saat lagi.',
      )
      setLoading(false)
    }
  }

  const clearFieldErrors = () => {
    if (emailError) setEmailError('')
    if (passwordError) setPasswordError('')
    if (error) setError('')
  }

  return (
      <div className="grid min-h-screen bg-[#f8f3eb] lg:grid-cols-2">
        <div className="relative hidden overflow-hidden bg-[#3b2a20] text-white lg:flex lg:flex-col lg:justify-between lg:p-10 xl:p-14">
          <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#fbe0c3]/15 blur-3xl"
          />
          <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-[#603a1f]/70 blur-3xl"
          />

          <div className="relative z-10 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fbe0c3] text-[#3b2a20]">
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
                <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
                <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
                <path d="M6 2v3" />
                <path d="M10 2v3" />
                <path d="M14 2v3" />
              </svg>
            </div>
            <div>
              <p className="text-lg font-bold tracking-tight">Skyview Cafe</p>
              <p className="text-xs text-stone-300">Panel Operasional Petugas</p>
            </div>
          </div>

          <div className="relative z-10 my-auto flex flex-col items-center py-8 text-center">
            <div className="relative flex h-56 w-56 items-center justify-center rounded-full border border-white/10 bg-white/5 shadow-2xl backdrop-blur-xs">
              <svg
                  className="h-28 w-28 text-[#fbe0c3]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
              >
                <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
                <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
                <path d="M6 2v3" />
                <path d="M10 2v3" />
                <path d="M14 2v3" />
                <path d="M5 21h10" />
              </svg>
            </div>

            <h2 className="mt-8 max-w-sm text-2xl font-bold leading-snug tracking-tight text-white xl:text-3xl">
              Kelola setiap pesanan dengan tenang dan cepat.
            </h2>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-stone-300">
              Pantau pesanan masuk, perbarui ketersediaan menu, dan atur QR meja dari satu tempat.
            </p>
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5 text-xs text-stone-300">
            <span>Skyview Cafe System</span>
            <span>Akses khusus petugas</span>
          </div>
        </div>

        <div className="flex items-center justify-center px-5 py-10 sm:px-8">
          <div className="w-full max-w-md rounded-3xl border border-stone-200 bg-white p-6 shadow-xs sm:p-8">
            <div className="mb-6 flex items-center justify-center gap-2.5 lg:hidden">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#3b2a20] text-[#fbe0c3]">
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
                  <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
                  <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
                  <path d="M6 2v3" />
                  <path d="M10 2v3" />
                  <path d="M14 2v3" />
                </svg>
              </div>
              <span className="text-lg font-bold tracking-tight text-[#3b2a20]">
              Skyview Cafe
            </span>
            </div>

            <div className="text-center lg:text-left">
              <h1 className="text-2xl font-bold tracking-tight text-stone-900">
                Login Petugas
              </h1>
              <p className="mt-1 text-sm text-stone-500">
                Masukkan akun petugas untuk mulai mengelola cafe.
              </p>
            </div>

            <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
              <div>
                <label
                    htmlFor="email"
                    className="mb-1.5 block text-sm font-medium text-stone-700"
                >
                  Email
                </label>
                <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="contoh@email.com"
                    className={inputClass(Boolean(emailError))}
                    onChange={clearFieldErrors}
                />
                {emailError && (
                    <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                      {emailError}
                    </p>
                )}
              </div>

              <div>
                <label
                    htmlFor="password"
                    className="mb-1.5 block text-sm font-medium text-stone-700"
                >
                  Kata sandi
                </label>
                <div className="relative">
                  <input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      placeholder="Masukkan kata sandi"
                      className={`${inputClass(Boolean(passwordError))} pr-11`}
                      onChange={clearFieldErrors}
                  />
                  <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer rounded-lg p-1.5 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700"
                  >
                    {showPassword ? (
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
                          <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                          <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                          <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                          <line x1="2" x2="22" y1="2" y2="22" />
                        </svg>
                    ) : (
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
                          <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                    )}
                  </button>
                </div>
                {passwordError && (
                    <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                      {passwordError}
                    </p>
                )}
              </div>

              {error && (
                  <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700"
                  >
                    <svg
                        className="mt-0.5 h-4 w-4 shrink-0"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
                      <path d="M12 9v4" />
                      <path d="M12 17h.01" />
                    </svg>
                    <span>{error}</span>
                  </div>
              )}

              <button
                  type="submit"
                  disabled={loading}
                  className="mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#603a1f] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#4b2d18] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading && (
                    <svg
                        className="h-4 w-4 animate-spin"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        aria-hidden="true"
                    >
                      <circle cx="12" cy="12" r="9" className="opacity-25" />
                      <path d="M21 12a9 9 0 0 0-9-9" strokeLinecap="round" />
                    </svg>
                )}
                <span>{loading ? 'Memproses...' : 'Masuk'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
  )
}