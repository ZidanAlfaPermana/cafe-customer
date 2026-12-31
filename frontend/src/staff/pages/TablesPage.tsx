import { useState, type FormEvent } from 'react'
import { useQuery } from '@tanstack/react-query'
import { QRCodeSVG } from 'qrcode.react'
import { api } from '../../api/client'

export default function TablesPage() {
  const query = useQuery({
    queryKey: ['tables'],
    queryFn: () =>
      api<{ id: string; name: string }[]>('/tables?limit=100'),
  })

  const [value, setValue] = useState('')
  const [error, setError] = useState('')
  const tables = query.data ?? []

  async function run(task: () => Promise<unknown>) {
    try {
      await task()
      setError('')
      await query.refetch()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal.')
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()

    const n = Number(value)

    if (!Number.isInteger(n) || n < 1 || n > 999) {
      return setError('Isi angka 1 sampai 999.')
    }

    if (tables.some((t) => t.name === `Meja ${n}`)) {
      return setError(`Meja ${n} sudah ada.`)
    }

    run(() =>
      api('/tables', 'POST', {
        name: `Meja ${n}`,
        qr_token: crypto.randomUUID(),
        is_active: true,
      }),
    )

    setValue('')
  }

  if (query.isPending) {
    return <p>Memuat meja...</p>
  }

  if (query.isError) {
    return <p>Meja gagal dimuat.</p>
  }

  return (
    <div className="space-y-4">
      <form
        onSubmit={onSubmit}
        noValidate
        className="rounded-2xl bg-white p-5"
      >
        <label htmlFor="meja" className="font-bold">
          Tambah nomor meja
        </label>

        <div className="mt-2 flex gap-2">
          <input
            id="meja"
            type="number"
            min="1"
            max="999"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="min-w-0 flex-1 rounded-lg border border-stone-300 px-3 py-2"
          />

          <button
            type="submit"
            className="rounded-full bg-[#603a1f] px-5 py-2 text-white"
          >
            Tambah
          </button>
        </div>

        {error && (
          <p role="alert" className="mt-2 text-sm text-red-700">
            {error}
          </p>
        )}
      </form>

      {tables.length === 0 && (
        <p className="text-sm text-stone-500">
          Belum ada meja.
        </p>
      )}

      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tables.map((t) => (
          <li
            key={t.id}
            className="flex flex-col items-center gap-2 rounded-2xl bg-white p-4"
          >
            <p className="font-bold">{t.name}</p>

            <QRCodeSVG
              value={`${window.location.origin}/m/${t.id}`}
              size={120}
              marginSize={2}
            />

            <a href={`/m/${t.id}`} target="_blank" rel="noreferrer" className="text-sm underline">
              Buka halaman meja
            </a>

            <button
              type="button"
              disabled={query.isFetching}
              onClick={() => {
                if (window.confirm(`Hapus ${t.name}?`)) {
                  run(() => api(`/tables/${t.id}`, 'DELETE'))
                }
              }}
              className="text-sm text-red-700 disabled:opacity-50"
            >
              Hapus
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}