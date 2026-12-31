import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router-dom'
import imageCompression from 'browser-image-compression'
import { z } from 'zod'
import { fetchCategories, fetchProduct, saveMenu, saveMenuWithImage } from '../../api/menu'
import { api } from '../../api/client'

const MAX_ORIGINAL_BYTES = 5 * 1024 * 1024
const MAX_COMPRESSED_BYTES = 4 * 1024 * 1024

const fieldClass = (hasError?: boolean) =>
    `mt-1.5 w-full rounded-xl border bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 outline-none transition focus:bg-white focus:ring-2 ${
        hasError
            ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
            : 'border-stone-300 focus:border-[#603a1f] focus:ring-[#fbe0c3]'
    }`

const schema = z.object({
  name: z.string().trim().min(2, 'Nama minimal 2 huruf').max(100, 'Nama maksimal 100 karakter'),
  categoryId: z.string().min(1, 'Kategori wajib dipilih'),
  price: z
      .number({ message: 'Harga wajib diisi' })
      .int('Harga harus bulat')
      .min(0, 'Harga tidak boleh negatif')
      .max(100_000_000, 'Harga terlalu besar'),
  imageUrl: z.string().optional(),
  description: z.string().max(1000, 'Deskripsi maksimal 1000 karakter').optional(),
})

type FormValues = z.infer<typeof schema>

function formatRupiah(amount: number) {
  if (!Number.isFinite(amount) || amount < 0) return 'Rp0'
  return `Rp${new Intl.NumberFormat('id-ID').format(amount)}`
}

function FieldError({ text }: { text?: string }) {
  if (!text) return null
  return (
      <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
        {text}
      </p>
  )
}

export default function MenuFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const isEdit = Boolean(id)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const previewUrlRef = useRef('')

  const [selectedImage, setSelectedImage] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [imageError, setImageError] = useState('')
  const [submitError, setSubmitError] = useState('')
  const [compressing, setCompressing] = useState(false)
  const [saving, setSaving] = useState(false)

  const [showCategory, setShowCategory] = useState(false)
  const [categoryName, setCategoryName] = useState('')
  const [categoryError, setCategoryError] = useState('')
  const [addingCategory, setAddingCategory] = useState(false)
  const [newCategoryId, setNewCategoryId] = useState('')

  const { data: categories = [], isLoading: categoriesLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
  })

  const {
    data: product,
    isLoading: productLoading,
    isError: productIsError,
  } = useQuery({
    queryKey: ['product', id],
    queryFn: () => fetchProduct(id!),
    enabled: isEdit,
  })

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', categoryId: '', price: 0, imageUrl: '', description: '' },
  })

  const watchedName = watch('name')
  const watchedCategoryId = watch('categoryId')
  const watchedPrice = watch('price')
  const watchedDescription = watch('description')

  function clearTemporaryImage() {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current)
      previewUrlRef.current = ''
    }
    setPreviewUrl('')
    setSelectedImage(null)
    setValue('imageUrl', product?.imageUrl ?? '', { shouldValidate: false })
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  useEffect(() => {
    if (!product) return
    reset({
      name: product.name,
      categoryId: product.categoryId ?? '',
      price: product.price,
      imageUrl: product.imageUrl ?? '',
      description: product.description ?? '',
    })
  }, [product, reset])

  useEffect(() => {
    if (!newCategoryId) return
    if (categories.some((c) => c.id === newCategoryId)) {
      setValue('categoryId', newCategoryId, { shouldValidate: true })
      setNewCategoryId('')
    }
  }, [newCategoryId, categories, setValue])

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current)
        previewUrlRef.current = ''
      }
    }
  }, [])

  async function addCategory() {
    const name = categoryName.trim()
    if (name.length < 2) return setCategoryError('Nama minimal 2 huruf.')

    const isDuplicate = categories.some((c) => c.name.toLowerCase() === name.toLowerCase())
    if (isDuplicate) return setCategoryError('Kategori sudah ada.')

    setAddingCategory(true)
    try {
      const created = await api<{ id: string }>('/categories', 'POST', {
        name,
        sortOrder: categories.length,
      })
      await queryClient.invalidateQueries({ queryKey: ['categories'] })
      setNewCategoryId(created.id)
      setCategoryName('')
      setCategoryError('')
      setShowCategory(false)
    } catch (error) {
      setCategoryError(error instanceof Error ? error.message : 'Gagal menambah kategori.')
    } finally {
      setAddingCategory(false)
    }
  }

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      e.target.value = ''
      return setImageError('File harus berupa gambar.')
    }
    if (file.size > MAX_ORIGINAL_BYTES) {
      e.target.value = ''
      return setImageError('Ukuran file asli maksimal 5 MB.')
    }

    setImageError('')
    setCompressing(true)
    try {
      const compressed = await imageCompression(file, {
        maxSizeMB: 0.2,
        maxWidthOrHeight: 800,
        useWebWorker: false,
      })

      if (compressed.size > MAX_COMPRESSED_BYTES) {
        e.target.value = ''
        return setImageError('Gambar hasil kompresi masih terlalu besar.')
      }

      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current)
      }

      const compressedFile = new File([compressed], file.name, {
        type: compressed.type || file.type,
      })
      const nextPreview = URL.createObjectURL(compressedFile)

      previewUrlRef.current = nextPreview
      setSelectedImage(compressedFile)
      setPreviewUrl(nextPreview)
      setValue('imageUrl', nextPreview, { shouldValidate: true })
    } catch {
      e.target.value = ''
      setImageError('Gambar gagal diproses.')
    } finally {
      setCompressing(false)
    }
  }

  async function onSubmit(values: FormValues) {
    setSubmitError('')
    setSaving(true)
    try {
      const input = {
        name: values.name,
        description: values.description || undefined,
        price: values.price,
        categoryId: values.categoryId || null,
        isAvailable: product?.isAvailable ?? false,
      }

      if (selectedImage) {
        await saveMenuWithImage(input, selectedImage, id)
      } else {
        await saveMenu(input, id)
      }

      clearTemporaryImage()

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['products'] }),
        queryClient.invalidateQueries({ queryKey: ['product', id] }),
      ])
      navigate('/petugas/menu')
    } catch {
      setSubmitError('Menu gagal disimpan. Periksa kembali data lalu coba lagi.')
    } finally {
      setSaving(false)
    }
  }

  if (categoriesLoading || (isEdit && productLoading)) {
    return (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="h-[520px] animate-pulse rounded-2xl border border-stone-200 bg-white lg:col-span-7" />
          <div className="h-96 animate-pulse rounded-2xl border border-stone-200 bg-white lg:col-span-5" />
        </div>
    )
  }

  if (isEdit && (productIsError || !product)) {
    return (
        <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center shadow-xs">
          <p className="text-base font-bold text-stone-900">Menu tidak ditemukan</p>
          <p className="mt-1 text-sm text-stone-500">
            Data menu mungkin sudah dihapus atau alamat tidak valid.
          </p>
          <Link
              to="/petugas/menu"
              className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#603a1f] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#4b2d18]"
          >
            <span>Kembali ke daftar menu</span>
          </Link>
        </div>
    )
  }

  const displayImage = previewUrl || product?.imageUrl
  const selectedCategoryName =
      categories.find((c) => c.id === watchedCategoryId)?.name ?? 'Kategori belum dipilih'
  const isAvailable = product?.isAvailable ?? false

  return (
      <div className="grid items-start gap-6 lg:grid-cols-12">
        <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs sm:p-6 lg:col-span-7"
        >
          <div className="border-b border-stone-100 pb-4">
            <h2 className="text-lg font-bold tracking-tight text-stone-900 sm:text-xl">
              {isEdit ? 'Edit Menu' : 'Tambah Menu Baru'}
            </h2>
            <p className="mt-0.5 text-xs text-stone-500">
              Lengkapi detail produk. Hasil tampilan dapat dilihat langsung di sisi kanan.
            </p>
          </div>

          <div>
            <label htmlFor="name" className="block text-sm font-medium text-stone-700">
              Nama menu
            </label>
            <input
                id="name"
                type="text"
                {...register('name')}
                className={fieldClass(Boolean(errors.name))}
                placeholder="Contoh: Es Kopi Susu"
            />
            <FieldError text={errors.name?.message} />
          </div>

          <div>
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="categoryId" className="text-sm font-medium text-stone-700">
                Kategori
              </label>
              <button
                  type="button"
                  onClick={() => setShowCategory((prev) => !prev)}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#603a1f] transition-colors hover:text-[#3b2a20]"
              >
                {!showCategory && (
                    <svg
                        className="h-3.5 w-3.5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                      <path d="M5 12h14" />
                      <path d="M12 5v14" />
                    </svg>
                )}
                <span>{showCategory ? 'Tutup' : 'Kategori baru'}</span>
              </button>
            </div>
            <select
                id="categoryId"
                {...register('categoryId')}
                className={fieldClass(Boolean(errors.categoryId))}
            >
              <option value="">Pilih kategori</option>
              {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
              ))}
            </select>
            <FieldError text={errors.categoryId?.message} />
          </div>

          {showCategory && (
              <div className="rounded-xl border border-stone-200 bg-stone-50 p-3">
                <div className="flex gap-2">
                  <input
                      value={categoryName}
                      onChange={(e) => setCategoryName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          addCategory()
                        }
                      }}
                      aria-label="Nama kategori baru"
                      placeholder="Contoh: Snack"
                      className="min-w-0 flex-1 rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#603a1f] focus:ring-2 focus:ring-[#fbe0c3]"
                  />
                  <button
                      type="button"
                      disabled={addingCategory}
                      onClick={addCategory}
                      className="cursor-pointer rounded-lg bg-[#603a1f] px-4 text-sm font-medium text-white transition-colors hover:bg-[#4b2d18] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {addingCategory ? '...' : 'Tambah'}
                  </button>
                </div>
                {categoryError && (
                    <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                      {categoryError}
                    </p>
                )}
              </div>
          )}

          <div>
            <label htmlFor="price" className="block text-sm font-medium text-stone-700">
              Harga (Rp)
            </label>
            <input
                id="price"
                type="number"
                min="0"
                {...register('price', { valueAsNumber: true })}
                className={fieldClass(Boolean(errors.price))}
                placeholder="Contoh: 15000"
            />
            <FieldError text={errors.price?.message} />
          </div>

          <div>
            <span className="block text-sm font-medium text-stone-700">Foto menu</span>
            <p className="mt-0.5 text-xs text-stone-500">
              Maksimal 5 MB (JPG, PNG, WebP). Foto hanya disimpan sementara di browser dan baru diunggah saat kamu menekan Simpan.
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-stone-300 bg-stone-50 px-4 py-2 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-100">
                <svg
                    className="h-4 w-4 text-[#603a1f]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" x2="12" y1="3" y2="15" />
                </svg>
                <span>{previewUrl ? 'Ganti foto' : 'Pilih foto'}</span>
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="sr-only"
                />
              </label>

              {previewUrl && (
                  <button
                      type="button"
                      onClick={clearTemporaryImage}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 transition-colors hover:bg-red-100"
                  >
                    <svg
                        className="h-3.5 w-3.5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                      <path d="M3 6h18" />
                      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                    </svg>
                    <span>Hapus foto sementara</span>
                  </button>
              )}

              {compressing && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#603a1f]">
                <svg
                    className="h-3.5 w-3.5 animate-spin"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="9" className="opacity-25" />
                  <path d="M21 12a9 9 0 0 0-9-9" strokeLinecap="round" />
                </svg>
                <span>Mengompres gambar...</span>
              </span>
              )}
            </div>

            {selectedImage && (
                <p className="mt-1.5 text-xs text-stone-500">
                  File siap unggah: {selectedImage.name} ({Math.round(selectedImage.size / 1024)} KB)
                </p>
            )}
            <FieldError text={imageError} />
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-stone-700">
              Deskripsi
            </label>
            <textarea
                id="description"
                {...register('description')}
                className={fieldClass(Boolean(errors.description))}
                rows={4}
                placeholder="Ceritakan rasa, komposisi, atau ukuran porsi..."
            />
            <FieldError text={errors.description?.message} />
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-3 text-xs text-stone-600">
            <svg
                className="mt-0.5 h-4 w-4 shrink-0 text-[#603a1f]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M12 16v-4" />
              <path d="M12 8h.01" />
            </svg>
            <span>
            {isEdit
                ? `Status menu saat ini: ${isAvailable ? 'Tersedia' : 'Tidak tersedia'}`
                : 'Menu baru akan dibuat dalam keadaan tidak tersedia dan dapat diaktifkan kapan saja.'}
          </span>
          </div>

          {submitError && (
              <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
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
                <span>{submitError}</span>
              </div>
          )}

          <div className="flex flex-wrap items-center gap-2 pt-2">
            <button
                type="submit"
                disabled={saving || compressing}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#603a1f] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#4b2d18] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving && (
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
              <span>{saving ? 'Menyimpan...' : compressing ? 'Memproses...' : 'Simpan'}</span>
            </button>

            <Link
                to="/petugas/menu"
                onClick={clearTemporaryImage}
                className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-stone-200 bg-white px-5 py-2.5 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-50"
            >
              Batal
            </Link>
          </div>
        </form>

        <aside className="space-y-3 lg:sticky lg:top-24 lg:col-span-5">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-sm font-bold text-stone-800">Pratinjau Kartu Menu</h3>
            <span className="rounded-full bg-[#fbe0c3]/70 px-2.5 py-0.5 text-[11px] font-semibold text-[#3b2a20]">
            Live
          </span>
          </div>

          <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs">
            <div className="relative aspect-[4/3] w-full bg-stone-100">
              {displayImage ? (
                  <img
                      src={displayImage}
                      alt={watchedName || 'Pratinjau menu'}
                      className="h-full w-full object-cover"
                  />
              ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-stone-400">
                    <svg
                        className="h-10 w-10"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                      <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                      <circle cx="9" cy="9" r="2" />
                      <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                    </svg>
                    <span className="text-xs font-medium">Belum ada foto</span>
                  </div>
              )}

              <span
                  className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-semibold shadow-xs ${
                      isAvailable
                          ? 'bg-emerald-600 text-white'
                          : 'bg-stone-800/85 text-white'
                  }`}
              >
              {isAvailable ? 'Tersedia' : 'Tidak tersedia'}
            </span>

              {previewUrl && (
                  <span className="absolute bottom-3 left-3 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 shadow-xs">
                Sementara
              </span>
              )}
            </div>

            <div className="p-4">
            <span className="inline-block rounded-full bg-[#fbe0c3]/50 px-2.5 py-0.5 text-[11px] font-semibold text-[#603a1f]">
              {selectedCategoryName}
            </span>

              <h4 className="mt-2 text-base font-bold text-stone-900">
                {watchedName?.trim() || 'Nama menu'}
              </h4>

              <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-stone-500">
                {watchedDescription?.trim() || 'Deskripsi menu akan tampil di sini.'}
              </p>

              <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3">
                <p className="text-base font-bold text-[#603a1f]">
                  {formatRupiah(Number(watchedPrice) || 0)}
                </p>
                <span className="rounded-lg bg-[#603a1f] px-3 py-1.5 text-xs font-semibold text-white">
                Pesan
              </span>
              </div>
            </div>
          </div>

          <p className="px-1 text-xs leading-relaxed text-stone-500">
            {previewUrl
                ? 'Foto yang dipilih belum diunggah ke server. Jika dibatalkan atau keluar dari halaman ini, file sementara otomatis dihapus dari memori.'
                : 'Perubahan di form sebelah kiri akan langsung terlihat pada pratinjau di atas.'}
          </p>
        </aside>
      </div>
  )
}