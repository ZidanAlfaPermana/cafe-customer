import { useEffect, useState, type ChangeEvent } from 'react'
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
const FIELD_CLASS = 'mt-1 w-full rounded-lg border border-stone-300 px-3 py-2'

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

function FieldError({ text }: { text?: string }) {
  if (!text) return null
  return <span className="text-sm text-red-700">{text}</span>
}

export default function MenuFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const isEdit = Boolean(id)

  const [selectedImage, setSelectedImage] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [imageError, setImageError] = useState('')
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
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', categoryId: '', price: 0, imageUrl: '', description: '' },
  })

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
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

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

    if (!file.type.startsWith('image/')) return setImageError('File harus berupa gambar.')
    if (file.size > MAX_ORIGINAL_BYTES) return setImageError('Ukuran file asli maksimal 5 MB.')

    setImageError('')
    setCompressing(true)
    try {
      const compressed = await imageCompression(file, {
        maxSizeMB: 0.2,
        maxWidthOrHeight: 800,
        useWebWorker: false,
      })

      if (compressed.size > MAX_COMPRESSED_BYTES) {
        return setImageError('Gambar hasil kompresi masih terlalu besar.')
      }

      const compressedFile = new File([compressed], file.name, {
        type: compressed.type || file.type,
      })
      const nextPreview = URL.createObjectURL(compressedFile)

      setSelectedImage(compressedFile)
      setPreviewUrl(nextPreview)
      setValue('imageUrl', nextPreview, { shouldValidate: true })
    } catch (error) {
      console.error('Gagal mengompres gambar:', error)
      setImageError('Gambar gagal diproses.')
    } finally {
      setCompressing(false)
    }
  }

  async function onSubmit(values: FormValues) {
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

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['products'] }),
        queryClient.invalidateQueries({ queryKey: ['product', id] }),
      ])
      navigate('/petugas/menu')
    } catch (error) {
      console.error('Gagal menyimpan menu:', error)
      alert(error instanceof Error ? error.message : 'Gagal menyimpan menu.')
    } finally {
      setSaving(false)
    }
  }

  if (categoriesLoading || (isEdit && productLoading)) {
    return <div className="rounded-2xl bg-white p-5">Memuat data...</div>
  }

  if (isEdit && (productIsError || !product)) {
    return (
      <div className="rounded-2xl bg-white p-5">
        <p>Menu tidak ditemukan.</p>
        <Link to="/petugas/menu" className="mt-3 inline-block text-blue-600">
          Kembali
        </Link>
      </div>
    )
  }

  const displayImage = previewUrl || product?.imageUrl

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="max-w-lg space-y-3 rounded-2xl bg-white p-5">
      <h2 className="text-xl font-bold">{isEdit ? 'Edit Menu' : 'Tambah Menu'}</h2>

      <label className="block">
        Nama menu
        <input type="text" {...register('name')} className={FIELD_CLASS} placeholder="Contoh: Es Kopi Susu" />
        <FieldError text={errors.name?.message} />
      </label>

      <label className="block">
        <div className="flex items-center justify-between">
          <span>Kategori</span>
          <button
            type="button"
            onClick={() => setShowCategory((prev) => !prev)}
            className="text-sm font-semibold text-[#603a1f] underline"
          >
            {showCategory ? 'Batal tambah kategori' : '+ Kategori baru'}
          </button>
        </div>
        <select {...register('categoryId')} className={FIELD_CLASS}>
          <option value="">Pilih kategori</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <FieldError text={errors.categoryId?.message} />
      </label>

      {showCategory && (
        <div className="rounded-xl bg-stone-50 p-3">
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
              className="min-w-0 flex-1 rounded-lg border border-stone-300 px-3 py-2"
            />
            <button
              type="button"
              disabled={addingCategory}
              onClick={addCategory}
              className="rounded-lg bg-[#603a1f] px-4 text-white disabled:opacity-50"
            >
              {addingCategory ? '...' : 'Tambah'}
            </button>
          </div>
          {categoryError && (
            <p role="alert" className="mt-1 text-sm text-red-700">
              {categoryError}
            </p>
          )}
        </div>
      )}

      <label className="block">
        Harga
        <input
          type="number"
          min="0"
          {...register('price', { valueAsNumber: true })}
          className={FIELD_CLASS}
          placeholder="Contoh: 15000"
        />
        <FieldError text={errors.price?.message} />
      </label>

      <label className="block">
        Foto menu
        <span className="mt-1 block text-xs text-stone-500">
          File asli maksimal 5 MB. Gambar akan dikompres sebelum dikirim ke server.
        </span>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          className={FIELD_CLASS}
        />
      </label>

      {compressing && <p className="text-sm text-stone-600">Mengompres gambar...</p>}

      {displayImage && (
        <div>
          <p className="mb-1 text-sm text-stone-600">{previewUrl ? 'Pratinjau foto' : 'Foto saat ini'}</p>
          <img src={displayImage} alt="Pratinjau menu" className="h-32 w-32 rounded-xl object-cover" />
        </div>
      )}
      <FieldError text={imageError} />

      <label className="block">
        Deskripsi
        <textarea {...register('description')} className={FIELD_CLASS} rows={4} placeholder="Deskripsi menu..." />
        <FieldError text={errors.description?.message} />
      </label>

      <div className="rounded-lg bg-stone-100 p-3 text-sm text-stone-600">
        {isEdit
          ? `Status menu saat ini: ${product?.isAvailable ? 'Tersedia' : 'Tidak tersedia'}`
          : 'Menu baru akan dibuat dalam keadaan tidak tersedia.'}
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving || compressing}
          className="rounded-full bg-[#603a1f] px-6 py-2 text-white disabled:opacity-50"
        >
          {saving ? 'Menyimpan...' : compressing ? 'Memproses...' : 'Simpan'}
        </button>
        <Link to="/petugas/menu" className="px-4 py-2">
          Batal
        </Link>
      </div>
    </form>
  )
}