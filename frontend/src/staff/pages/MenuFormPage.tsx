import {
  useEffect,
  useState,
  type ChangeEvent,
} from 'react'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import {
  Link,
  useNavigate,
  useParams,
} from 'react-router-dom'

import imageCompression from 'browser-image-compression'
import { z } from 'zod'

import {
  fetchCategories,
  fetchProduct,
  saveMenu,
  saveMenuWithImage,
} from '../../api/menu'

const schema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Nama minimal 2 huruf')
    .max(100, 'Nama maksimal 100 karakter'),

  categoryId: z
    .string()
    .min(1, 'Kategori wajib dipilih'),

  price: z
    .number({
      message: 'Harga wajib diisi',
    })
    .int('Harga harus bulat')
    .min(0, 'Harga tidak boleh negatif')
    .max(
      100_000_000,
      'Harga terlalu besar',
    ),

  imageUrl: z.string().optional(),

  description: z
    .string()
    .max(
      1000,
      'Deskripsi maksimal 1000 karakter',
    )
    .optional(),
})

type FormValues = z.infer<typeof schema>

const field =
  'mt-1 w-full rounded-lg border border-stone-300 px-3 py-2'

export default function MenuFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const isEdit = Boolean(id)

  const [selectedImage, setSelectedImage] =
    useState<File | null>(null)

  const [imageError, setImageError] =
    useState('')

  const [compressing, setCompressing] =
    useState(false)

  const [saving, setSaving] =
    useState(false)

  const {
    data: categories = [],
    isLoading: categoriesLoading,
  } = useQuery({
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

    defaultValues: {
      name: '',
      categoryId: '',
      price: 0,
      imageUrl: '',
      description: '',
    },
  })

  useEffect(() => {
    if (!product) return

    reset({
      name: product.name,
      categoryId:
        product.categoryId ?? '',
      price: product.price,
      imageUrl:
        product.imageUrl ?? '',
      description:
        product.description ?? '',
    })
  }, [product, reset])

  async function onFile(
    e: ChangeEvent<HTMLInputElement>,
  ) {
    const file = e.target.files?.[0]

    if (!file) return

    if (!file.type.startsWith('image/')) {
      setImageError(
        'File harus berupa gambar.',
      )
      return
    }

    /*
     * Backend maksimal 4 MB.
     * Kita tetap membatasi file asli
     * maksimal 5 MB sesuai kebutuhan UI.
     */
    if (file.size > 5 * 1024 * 1024) {
      setImageError(
        'Ukuran file asli maksimal 5 MB.',
      )
      return
    }

    setImageError('')
    setCompressing(true)

    try {
      const compressed =
        await imageCompression(file, {
          maxSizeMB: 0.2,
          maxWidthOrHeight: 800,
          useWebWorker: false,
        })

      /*
       * Pastikan hasil kompresi juga
       * tidak melebihi batas backend 4 MB.
       */
      if (
        compressed.size >
        4 * 1024 * 1024
      ) {
        setImageError(
          'Gambar hasil kompresi masih terlalu besar.',
        )
        return
      }

      const compressedFile =
        new File(
          [compressed],
          file.name,
          {
            type:
              compressed.type ||
              file.type,
          },
        )

      setSelectedImage(
        compressedFile,
      )

      /*
       * Preview hanya menggunakan
       * object URL di browser.
       */
      setValue(
        'imageUrl',
        URL.createObjectURL(
          compressedFile,
        ),
        {
          shouldValidate: true,
        },
      )
    } catch (error) {
      console.error(
        'Gagal mengompres gambar:',
        error,
      )

      setImageError(
        'Gambar gagal diproses.',
      )
    } finally {
      setCompressing(false)
    }
  }

  async function onSubmit(
    values: FormValues,
  ) {
    try {
      setSaving(true)

      const input = {
        name: values.name,
        description:
          values.description || undefined,
        price: values.price,
        categoryId:
          values.categoryId || null,

        /*
         * Menu baru mengikuti default backend:
         * tidak tersedia.
         *
         * Saat edit, pertahankan status
         * yang sudah ada.
         */
        isAvailable:
          product?.isAvailable ?? false,
      }

      if (selectedImage) {
        await saveMenuWithImage(
          input,
          selectedImage,
          id,
        )
      } else {
        await saveMenu(
          input,
          id,
        )
      }

      await queryClient.invalidateQueries({
        queryKey: ['products'],
      })

      await queryClient.invalidateQueries({
        queryKey: ['product', id],
      })

      navigate('/petugas/menu')
    } catch (error) {
      console.error(
        'Gagal menyimpan menu:',
        error,
      )

      alert(
        error instanceof Error
          ? error.message
          : 'Gagal menyimpan menu.',
      )
    } finally {
      setSaving(false)
    }
  }

  function message(
    text?: string,
  ) {
    if (!text) return null

    return (
      <span className="text-sm text-red-700">
        {text}
      </span>
    )
  }

  if (
    categoriesLoading ||
    (isEdit && productLoading)
  ) {
    return (
      <div className="rounded-2xl bg-white p-5">
        Memuat data...
      </div>
    )
  }

  if (
    isEdit &&
    (productIsError || !product)
  ) {
    return (
      <div className="rounded-2xl bg-white p-5">
        <p>Menu tidak ditemukan.</p>

        <Link
          to="/petugas/menu"
          className="mt-3 inline-block text-blue-600"
        >
          Kembali
        </Link>
      </div>
    )
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="max-w-lg space-y-3 rounded-2xl bg-white p-5"
    >
      <h2 className="text-xl font-bold">
        {isEdit
          ? 'Edit Menu'
          : 'Tambah Menu'}
      </h2>

      {/* NAMA */}
      <label className="block">
        Nama menu

        <input
          type="text"
          {...register('name')}
          className={field}
          placeholder="Contoh: Es Kopi Susu"
        />

        {message(
          errors.name?.message,
        )}
      </label>

      {/* KATEGORI */}
      <label className="block">
        Kategori

        <select
          {...register('categoryId')}
          className={field}
        >
          <option value="">
            Pilih kategori
          </option>

          {categories.map(
            (category) => (
              <option
                key={category.id}
                value={category.id}
              >
                {category.name}
              </option>
            ),
          )}
        </select>

        {message(
          errors.categoryId?.message,
        )}
      </label>

      {/* HARGA */}
      <label className="block">
        Harga

        <input
          type="number"
          min="0"
          {...register('price', {
            valueAsNumber: true,
          })}
          className={field}
          placeholder="Contoh: 15000"
        />

        {message(
          errors.price?.message,
        )}
      </label>

      {/* FOTO */}
      <label className="block">
        Foto menu

        <span className="mt-1 block text-xs text-stone-500">
          File asli maksimal 5 MB.
          Gambar akan dikompres sebelum
          dikirim ke server.
        </span>

        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={onFile}
          className={field}
        />
      </label>

      {compressing && (
        <p className="text-sm text-stone-600">
          Mengompres gambar...
        </p>
      )}

      {product?.imageUrl &&
        !selectedImage && (
          <div>
            <p className="mb-1 text-sm text-stone-600">
              Foto saat ini
            </p>

            <img
              src={product.imageUrl}
              alt={product.name}
              className="h-32 w-32 rounded-xl object-cover"
            />
          </div>
        )}

      {message(imageError)}

      {/* DESKRIPSI */}
      <label className="block">
        Deskripsi

        <textarea
          {...register('description')}
          className={field}
          rows={4}
          placeholder="Deskripsi menu..."
        />

        {message(
          errors.description?.message,
        )}
      </label>

      {/* STATUS */}
      <div className="rounded-lg bg-stone-100 p-3 text-sm text-stone-600">
        {isEdit
          ? `Status menu saat ini: ${
              product?.isAvailable
                ? 'Tersedia'
                : 'Tidak tersedia'
            }`
          : 'Menu baru akan dibuat dalam keadaan tidak tersedia.'}
      </div>

      {/* BUTTON */}
      <div className="flex gap-3">
        <button
          type="submit"
          disabled={
            saving || compressing
          }
          className="rounded-full bg-[#603a1f] px-6 py-2 text-white disabled:opacity-50"
        >
          {saving
            ? 'Menyimpan...'
            : compressing
              ? 'Memproses...'
              : 'Simpan'}
        </button>

        <Link
          to="/petugas/menu"
          className="px-4 py-2"
        >
          Batal
        </Link>
      </div>
    </form>
  )
}