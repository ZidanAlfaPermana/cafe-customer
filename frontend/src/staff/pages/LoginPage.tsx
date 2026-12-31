import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { login } from '../auth'

const field = 'mt-1 w-full rounded-lg border border-stone-300 px-3 py-2'

export default function LoginPage() {
  const [error, setError] = useState('')
  const navigate = useNavigate()

 async function onSubmit(e: FormEvent<HTMLFormElement>) {
  e.preventDefault()
  const data = new FormData(e.currentTarget)
  try {
    await login(String(data.get('email')), String(data.get('password')))
    navigate('/petugas', { replace: true })
  } catch (err) {
    setError(err instanceof Error ? err.message : 'Login gagal.')
  }
}

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#3b2a20] p-4">
      <form onSubmit={onSubmit} className="w-full max-w-sm rounded-2xl bg-[#fbf8f2] p-8">
        <p className="text-center text-4xl">☕</p>
        <h1 className="text-center text-2xl font-bold">Skyview Cafe</h1>
        <p className="text-center text-sm text-stone-600">Masuk sebagai staff</p>

        <label className="mt-6 block text-sm font-semibold">
          Email
          <input name="email" type="email" required className={field} />
        </label>
        <label className="mt-4 block text-sm font-semibold">
          Kata sandi
          <input name="password" type="password" required className={field} />
        </label>

        {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
        <button className="mt-6 w-full rounded-full bg-[#603a1f] py-3 font-semibold text-white">Masuk</button>
      </form>
    </main>
  )
}