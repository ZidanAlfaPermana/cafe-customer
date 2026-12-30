import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { z } from 'zod'
import { addProduct, categories, products, updateProduct } from '../../mocks/menu'

const schema = z.object({
  name: z.string().trim().min(2, 'Nama minimal 2 huruf'),
  categoryId: z.number(),
  price: z.number({ message: 'Harga wajib diisi' }).int('Harga harus bulat').positive('Harga harus lebih dari 0'),
  imageUrl: z.string().trim().startsWith('/', 'Awali dengan /'),
  description: z.string().trim().min(1, 'Deskripsi wajib diisi'),
})
type FormValues = z.infer<typeof schema>

const field = 'mt-1 w-full rounded-lg border border-stone-300 px-3 py-2'

export default function MenuFormPage() {
  const { id } = useParams()
  const product = products.find((p) => p.id === Number(id))
  const client = useQueryClient()
  const navigate = useNavigate()
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: product ?? { name: '', categoryId: categories[0]?.id, imageUrl: '/images/', description: '' },
  })

  if (id && !product) return <p>Menu tidak ditemukan.</p>

  function onSubmit(values: FormValues) {
    if (product) updateProduct(product.id, values)
    else addProduct(values)
    client.invalidateQueries({ queryKey: ['products'] })
    navigate('/petugas/menu')
  }

  const message = (text?: string) => text && <span className="text-sm text-red-700">{text}</span>

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="max-w-lg space-y-3 rounded-2xl bg-white p-5">
      <h2 className="text-xl font-bold">{product ? 'Edit Menu' : 'Tambah Menu'}</h2>
      <label className="block">Nama menu<input {...register('name')} className={field} />{message(errors.name?.message)}</label>
      <label className="block">Kategori
        <select {...register('categoryId', { valueAsNumber: true })} className={field}>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </label>
      <label className="block">Harga<input type="number" {...register('price', { valueAsNumber: true })} className={field} />{message(errors.price?.message)}</label>
      <label className="block">Lokasi gambar<input {...register('imageUrl')} className={field} />{message(errors.imageUrl?.message)}</label>
      <label className="block">Deskripsi<textarea {...register('description')} className={field} />{message(errors.description?.message)}</label>
      <div className="flex gap-3">
        <button className="rounded-full bg-[#603a1f] px-6 py-2 text-white">Simpan</button>
        <Link to="/petugas/menu" className="px-4 py-2">Batal</Link>
      </div>
    </form>
  )
}