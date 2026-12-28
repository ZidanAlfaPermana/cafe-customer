import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { z } from 'zod'
import {
  addProduct,
  categories,
  products,
  toggleProductAvailability,
} from '../../mocks/menu'
import { formatRupiah } from '../../lib/format'

const schema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Nama minimal 2 huruf'),

  categoryId: z.number(),

  price: z
    .number({ message: 'Harga wajib diisi' })
    .int('Harga harus bulat')
    .positive('Harga harus lebih dari 0'),

  imageUrl: z
    .string()
    .trim()
    .startsWith(
      '/',
      'Awali dengan /, contoh /images/es-teh.jpg',
    ),

  description: z
    .string()
    .trim()
    .min(1, 'Deskripsi wajib diisi'),
})

type FormValues = z.infer<typeof schema>

const field =
  'mt-2 w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm text-stone-800 outline-none transition placeholder:text-stone-400 focus:border-[#603a1f] focus:ring-2 focus:ring-[#603a1f]/10'

const errorText =
  'mt-1.5 text-xs text-red-600'

export default function MenuManagePage() {
  const client = useQueryClient()

  const [message, setMessage] = useState('')

  // Digunakan untuk membuat component membaca ulang
  // data products setelah status menu berubah.
  const [, setRefresh] = useState(0)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),

    defaultValues: {
      name: '',
      categoryId: categories[0]?.id,
      price: undefined,
      imageUrl: '/images/',
      description: '',
    },
  })

  function handleToggleAvailability(
    productId: number,
  ) {
    toggleProductAvailability(productId)

    setRefresh((value) => value + 1)
  }

  function onSubmit(values: FormValues) {
    addProduct(values)

    client.invalidateQueries({
      queryKey: ['products'],
    })

    setMessage(
      `${values.name} berhasil ditambahkan.`,
    )

    reset({
      name: '',
      categoryId: categories[0]?.id,
      price: undefined,
      imageUrl: '/images/',
      description: '',
    })
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2">

      {/* ================================================= */}
      {/* FORM TAMBAH MENU */}
      {/* ================================================= */}

      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">

        {/* Header */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-stone-900">
            Tambah Menu
          </h2>

          <p className="mt-1 text-sm text-stone-500">
            Tambahkan makanan atau minuman baru
            ke daftar menu cafe.
          </p>
        </div>


        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-5"
        >

          {/* ================= NAMA ================= */}

          <div>
            <label
              htmlFor="name"
              className="block text-sm font-semibold text-stone-800"
            >
              Nama Menu
            </label>

            <input
              id="name"
              {...register('name')}
              className={field}
              placeholder="Contoh: Iced Latte"
            />

            {errors.name && (
              <p className={errorText}>
                {errors.name.message}
              </p>
            )}
          </div>


          {/* ================= KATEGORI ================= */}

          <div>
            <label
              htmlFor="categoryId"
              className="block text-sm font-semibold text-stone-800"
            >
              Kategori
            </label>

            <select
              id="categoryId"
              {...register('categoryId', {
                valueAsNumber: true,
              })}
              className={field}
            >
              {categories.map((category) => (
                <option
                  key={category.id}
                  value={category.id}
                >
                  {category.name}
                </option>
              ))}
            </select>

            {errors.categoryId && (
              <p className={errorText}>
                {errors.categoryId.message}
              </p>
            )}
          </div>


          {/* ================= HARGA ================= */}

          <div>
            <label
              htmlFor="price"
              className="block text-sm font-semibold text-stone-800"
            >
              Harga
            </label>

            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-medium text-stone-500">
                Rp
              </span>

              <input
                id="price"
                type="number"
                {...register('price', {
                  valueAsNumber: true,
                })}
                className={`${field} pl-11`}
                placeholder="28000"
              />
            </div>

            {errors.price && (
              <p className={errorText}>
                {errors.price.message}
              </p>
            )}
          </div>


          {/* ================= GAMBAR ================= */}

          <div>
            <label
              htmlFor="imageUrl"
              className="block text-sm font-semibold text-stone-800"
            >
              Lokasi Gambar
            </label>

            <input
              id="imageUrl"
              {...register('imageUrl')}
              className={field}
              placeholder="/images/iced-latte.jpg"
            />

            <p className="mt-1.5 text-xs text-stone-400">
              Contoh: /images/iced-latte.jpg
            </p>

            {errors.imageUrl && (
              <p className={errorText}>
                {errors.imageUrl.message}
              </p>
            )}
          </div>


          {/* ================= DESKRIPSI ================= */}

          <div>
            <label
              htmlFor="description"
              className="block text-sm font-semibold text-stone-800"
            >
              Deskripsi
            </label>

            <textarea
              id="description"
              {...register('description')}
              rows={4}
              className={`${field} resize-none`}
              placeholder="Contoh: Smooth coffee with fresh milk and ice."
            />

            {errors.description && (
              <p className={errorText}>
                {errors.description.message}
              </p>
            )}
          </div>


          {/* ================= BUTTON ================= */}

          <button
            type="submit"
            className="w-full rounded-xl bg-[#603a1f] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#4d2e18] active:scale-[0.99]"
          >
            Simpan Menu
          </button>


          {/* ================= SUCCESS ================= */}

          {message && (
            <div
              role="status"
              className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700"
            >
              ✓ {message}
            </div>
          )}

        </form>
      </div>


      {/* ================================================= */}
      {/* DAFTAR MENU */}
      {/* ================================================= */}

      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">

        {/* Header */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-stone-900">
            Daftar Menu
          </h2>

          <p className="mt-1 text-sm text-stone-500">
            Klik status menu untuk mengubah
            ketersediaannya.
          </p>
        </div>


        {/* ================= MENU LIST ================= */}

        <div className="space-y-3">

          {products.map((product) => (

            <div
              key={product.id}
              className="rounded-xl border border-stone-200 bg-[#fcfaf6] p-4 transition hover:border-stone-300"
            >

              <div className="flex items-start justify-between gap-4">

                {/* INFO MENU */}
                <div className="min-w-0">

                  <h3 className="font-semibold text-stone-900">
                    {product.name}
                  </h3>

                  <p className="mt-1 text-sm text-stone-500">
                    {product.description}
                  </p>

                </div>


                {/* HARGA */}
                <span className="shrink-0 font-semibold text-[#603a1f]">
                  {formatRupiah(product.price)}
                </span>

              </div>


              {/* ================= STATUS ================= */}

              <div className="mt-4 flex items-center justify-between border-t border-stone-200 pt-3">

                <span className="text-xs text-stone-500">
                  Status menu
                </span>

                <button
                  type="button"
                  onClick={() =>
                    handleToggleAvailability(
                      product.id,
                    )
                  }
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    product.isAvailable
                      ? 'bg-green-100 text-green-700 hover:bg-green-200'
                      : 'bg-red-100 text-red-700 hover:bg-red-200'
                  }`}
                >
                  {product.isAvailable
                    ? '✓ Tersedia'
                    : '✕ Tidak tersedia'}
                </button>

              </div>

            </div>

          ))}

        </div>

      </div>

    </div>
  )
}