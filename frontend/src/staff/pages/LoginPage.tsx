import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { login } from '../auth'
import { ApiError } from '../../api/client'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const inputClass = (hasError: boolean) =>
  `mt-1 w-full rounded-xl border px-3 py-2.5 outline-none transition focus:ring-2 ${
    hasError
      ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
      : 'border-stone-300 focus:border-[#603a1f] focus:ring-[#fbe0c3]'
  }`

export default function LoginPage() {
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [emailError, setEmailError] = useState('')
  const [passwordError, setPasswordError] = useState('')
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
          : err instanceof Error
            ? err.message
            : 'Login gagal.',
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
    <div className="flex min-h-screen items-center justify-center bg-[#f8f3eb] px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-sm md:p-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-stone-900">Login Petugas</h1>
          <p className="mt-1 text-sm text-stone-500">Masuk untuk mengelola cafe.</p>
        </div>

        <form onSubmit={onSubmit} noValidate className="mt-6">
          <label htmlFor="email" className="block text-sm font-medium text-stone-700">
            Email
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
              <p role="alert" className="mt-1 text-sm text-red-700">
                {emailError}
              </p>
            )}
          </label>

          <label htmlFor="password" className="mt-4 block text-sm font-medium text-stone-700">
            Kata sandi
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="Masukkan kata sandi"
              className={inputClass(Boolean(passwordError))}
              onChange={clearFieldErrors}
            />
            {passwordError && (
              <p role="alert" className="mt-1 text-sm text-red-700">
                {passwordError}
              </p>
            )}
          </label>

          {error && (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700"
            >
              ⚠️ {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-6 w-full cursor-pointer rounded-full bg-[#603a1f] py-3 font-semibold text-white transition hover:bg-[#4d2f19] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Memproses...' : 'Masuk'}
          </button>
        </form>
      </div>
    </div>
  )
}