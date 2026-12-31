import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../api/client'
import { fetchCategories } from '../../api/menu'
import type { Category } from '../../types/menu' // sesuaikan path tipe jika berbeda
import ErrorState from '../components/ErrorState'
import { Pagination, Toolbar } from '../components/ListControls'
import { useListControls } from '../useListControls'

const SORT_OPTIONS = [
  { label: 'Nama A-Z', compare: (a: Category, b: Category) => a.name.localeCompare(b.name) },
  { label: 'Nama Z-A', compare: (a: Category, b: Category) => b.name.localeCompare(a.name) },
]

function getErrorMessage(err: unknown, fallback: string) {
  return err instanceof Error ? err.message : fallback
}

export default function CategoriesPage() {
  const client = useQueryClient()
  const query = useQuery({ queryKey: ['categories'], queryFn: fetchCategories })

  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingName, setEditingName] = useState('')

  const categories = query.data ?? []
  const controls = useListControls(categories, (category) => category.name, SORT_OPTIONS)

  const invalidateCategories = () => {
    setError('')
    return client.invalidateQueries({ queryKey: ['categories'] })
  }

  const add = useMutation({
    mutationFn: (value: string) =>
      api('/categories', 'POST', { name: value, sortOrder: categories.length }),
    onSuccess: () => {
      setName('')
      return invalidateCategories()
    },
    onError: (e) => setError(getErrorMessage(e, 'Gagal menambahkan kategori.')),
  })

  const update = useMutation({
    mutationFn: ({ id, value }: { id: string; value: string }) =>
      api(`/categories/${id}`, 'PUT', { name: value }),
    onSuccess: () => {
      setEditingId(null)
      setEditingName('')
      return invalidateCategories()
    },
    onError: (e) => setError(getErrorMessage(e, 'Gagal mengubah kategori.')),
  })

  const remove = useMutation({
    mutationFn: (id: string) => api(`/categories/${id}`, 'DELETE'),
    onSuccess: invalidateCategories,
    onError: (e) => setError(getErrorMessage(e, 'Gagal menghapus kategori.')),
  })

  function validateName(value: string, excludeId?: string) {
    if (value.length < 2) return 'Nama kategori minimal 2 huruf.'
    const isDuplicate = categories.some(
      (c) => c.id !== excludeId && c.name.toLowerCase() === value.toLowerCase(),
    )
    return isDuplicate ? 'Kategori sudah ada.' : ''
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const value = name.trim()
    const validationError = validateName(value)
    if (validationError) return setError(validationError)

    setError('')
    add.mutate(value)
  }

  function startEdit(category: Category) {
    setError('')
    setEditingId(category.id)
    setEditingName(category.name)
  }

  function cancelEdit() {
    setEditingId(null)
    setEditingName('')
  }

  function saveEdit(id: string) {
    const value = editingName.trim()
    const validationError = validateName(value, id)
    if (validationError) return setError(validationError)

    setError('')
    update.mutate({ id, value })
  }

  function handleDelete(category: Category) {
    if (!window.confirm(`Hapus kategori "${category.name}"?`)) return
    setError('')
    remove.mutate(category.id)
  }

  if (query.isPending) return <p className="text-sm text-stone-600">Memuat kategori...</p>
  if (query.isError) {
    return <ErrorState error={query.error} retrying={query.isFetching} onRetry={() => query.refetch()} />
  }

  return (
    <div className="space-y-4">
      <form
        onSubmit={onSubmit}
        noValidate
        className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm"
      >
        <label htmlFor="kategori" className="text-sm font-bold text-stone-900">
          Tambah kategori
        </label>
        <div className="mt-2.5 flex gap-2.5">
          <input
            id="kategori"
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              if (error) setError('')
            }}
            placeholder="Contoh: Snack"
            className="min-w-0 flex-1 rounded-xl border border-stone-300 bg-stone-50/50 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#603a1f] focus:bg-white focus:ring-2 focus:ring-[#fbe0c3]"
          />
          <button
            type="submit"
            disabled={add.isPending}
            className="cursor-pointer rounded-xl bg-[#603a1f] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#4d2f19] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {add.isPending ? '...' : 'Tambah'}
          </button>
        </div>
        {error && (
          <p role="alert" className="mt-2 text-sm text-red-700">
            {error}
          </p>
        )}
      </form>

      <Toolbar list={controls} />

      <ul className="space-y-2.5">
        {controls.pageItems.map((category) => {
          const isEditing = editingId === category.id

          return (
            <li
              key={category.id}
              className="rounded-xl border border-stone-200/70 bg-white px-4 py-3.5 shadow-sm transition hover:border-[#d8c3ab]"
            >
              {isEditing ? (
                <div className="flex flex-wrap gap-2 sm:flex-nowrap">
                  <input
                    value={editingName}
                    onChange={(e) => {
                      setEditingName(e.target.value)
                      if (error) setError('')
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') saveEdit(category.id)
                      if (e.key === 'Escape') cancelEdit()
                    }}
                    autoFocus
                    className="min-w-0 flex-1 rounded-lg border border-[#b99672] bg-stone-50/40 px-3 py-2 text-sm outline-none focus:border-[#603a1f] focus:bg-white focus:ring-2 focus:ring-[#fbe0c3]"
                  />
                  <button
                    type="button"
                    disabled={update.isPending}
                    onClick={() => saveEdit(category.id)}
                    className="cursor-pointer rounded-lg bg-[#603a1f] px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-[#4d2f19] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {update.isPending ? '...' : 'Simpan'}
                  </button>
                  <button
                    type="button"
                    onClick={cancelEdit}
                    className="cursor-pointer rounded-lg border border-[#d8c3ab] bg-[#f8f3eb] px-3.5 py-2 text-sm font-semibold text-[#5a3921] transition hover:bg-[#efe4d4]"
                  >
                    Batal
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-semibold text-stone-900">{category.name}</span>
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={() => startEdit(category)}
                      className="cursor-pointer rounded-lg border border-[#d8c3ab] bg-[#f8f3eb] px-3.5 py-2 text-sm font-semibold text-[#5a3921] transition hover:bg-[#efe4d4]"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={remove.isPending}
                      onClick={() => handleDelete(category)}
                      className="cursor-pointer rounded-lg border border-[#7c4d2b]/30 bg-[#8b5a36] px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-[#6e4527] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              )}
            </li>
          )
        })}
      </ul>

      <Pagination list={controls} />
    </div>
  )
}