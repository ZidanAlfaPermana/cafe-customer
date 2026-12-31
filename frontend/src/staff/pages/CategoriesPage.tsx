import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../api/client'
import { fetchCategories } from '../../api/menu'
import ErrorState from '../components/ErrorState'
import { Pagination, Toolbar } from '../components/ListControls'
import { useListControls } from '../useListControls'

export default function CategoriesPage() {
  const client = useQueryClient()
  const query = useQuery({ queryKey: ['categories'], queryFn: fetchCategories })
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  const controls = useListControls(query.data ?? [], (c) => c.name, [
    { label: 'Nama A-Z', compare: (a, b) => a.name.localeCompare(b.name) },
    { label: 'Nama Z-A', compare: (a, b) => b.name.localeCompare(a.name) },
  ])

  const add = useMutation({
    mutationFn: (value: string) => api('/categories', 'POST', { name: value, sortOrder: query.data?.length ?? 0 }),
    onSuccess: () => {
      setName('')
      return client.invalidateQueries({ queryKey: ['categories'] })
    },
    onError: (e) => setError(e.message),
  })

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    const value = name.trim()
    if (value.length < 2) return setError('Nama minimal 2 huruf.')
    if (query.data?.some((c) => c.name.toLowerCase() === value.toLowerCase())) {
      return setError('Kategori sudah ada.')
    }
    setError('')
    add.mutate(value)
  }

  if (query.isPending) return <p>Memuat kategori...</p>
  if (query.isError) {
    return <ErrorState error={query.error} retrying={query.isFetching} onRetry={() => query.refetch()} />
  }

  return (
    <div className="space-y-4">
      <form onSubmit={onSubmit} noValidate className="rounded-2xl bg-white p-5">
        <label htmlFor="kategori" className="font-bold">Tambah kategori</label>
        <div className="mt-2 flex gap-2">
          <input id="kategori" value={name} onChange={(e) => setName(e.target.value)} placeholder="Contoh: Snack" className="min-w-0 flex-1 rounded-xl border border-stone-300 px-3 py-2" />
          <button disabled={add.isPending} className="rounded-xl bg-[#603a1f] px-5 text-white disabled:opacity-50">
            {add.isPending ? '...' : 'Tambah'}
          </button>
        </div>
        {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
      </form>

      <Toolbar list={controls} />

      <ul className="space-y-2">
        {controls.pageItems.map((c) => (
          <li key={c.id} className="rounded-xl bg-white px-4 py-3 font-semibold">{c.name}</li>
        ))}
      </ul>

      <Pagination list={controls} />
    </div>
  )
}