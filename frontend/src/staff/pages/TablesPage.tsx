import { useState, type FormEvent } from 'react'
import { QRCodeSVG } from 'qrcode.react'

const KEY = 'orderly-mock-tables'

function loadTables(): number[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[12]')
  } catch {
    return [12]
  }
}

export default function TablesPage() {
  const [tables, setTables] = useState(loadTables)
  const [value, setValue] = useState('')
  const [error, setError] = useState('')

  function save(next: number[]) {
    setTables(next)
    localStorage.setItem(KEY, JSON.stringify(next))
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    const n = Number(value)
    if (!Number.isInteger(n) || n < 1 || n > 999) return setError('Isi angka 1 sampai 999.')
    if (tables.includes(n)) return setError(`Meja ${n} sudah ada.`)
    save([...tables, n].sort((a, b) => a - b))
    setValue('')
    setError('')
  }

  return (
    <div className="space-y-4">
      <form onSubmit={onSubmit} noValidate className="rounded-2xl bg-white p-5">
        <label htmlFor="meja" className="font-bold">Tambah nomor meja</label>
        <div className="mt-2 flex gap-2">
          <input id="meja" type="number" value={value} onChange={(e) => setValue(e.target.value)} className="min-w-0 flex-1 rounded-lg border border-stone-300 px-3 py-2" />
          <button className="rounded-full bg-[#603a1f] px-5 py-2 text-white">Tambah</button>
        </div>
        {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
      </form>

      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tables.map((n) => (
          <li key={n} className="flex flex-col items-center gap-2 rounded-2xl bg-white p-4">
            <p className="font-bold">Meja {n}</p>
            <QRCodeSVG value={`${window.location.origin}/m/${n}`} size={120} marginSize={2} />
            <button onClick={() => save(tables.filter((t) => t !== n))} className="text-sm text-red-700">Hapus</button>
          </li>
        ))}
      </ul>
    </div>
  )
}