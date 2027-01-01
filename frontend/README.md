# Orderly — Frontend

 Pemesanan cafe lewat QR di meja. Pelanggan memesan tanpa login dan membayar di kasir. Penjual mengelola pesanan lewat dashboard.

## Fitur

**Pelanggan**
- Sambutan per meja dari hasil scan QR (`/m/{idMeja}`)
- Menu dengan kategori, pencarian, dan detail produk
- Keranjang dan checkout
- Pesanan Saya (disimpan di perangkat) dan status pesanan yang diperbarui otomatis

**Penjual**
- Login staff
- Pesanan masuk, ubah status, dan riwayat
- Kelola menu (tambah, edit, hapus, foto, ketersediaan)
- Tambah dan lihat kategori
- Kelola meja dan QR Code
- Cari, urutkan, dan pagination di halaman daftar

**PWA**
- Bisa dipasang
- Tampilan aplikasi dan menu terakhir bisa dibuka saat offline
- Data pesanan dan login tidak di-cache

## Teknologi

React, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query, React Hook Form, Zod, vite-plugin-pwa.

`vite-plugin-pwa` dipakai karena membuat manifest dan service worker dari konfigurasi Vite, tanpa menulis service worker sendiri.

## Kebutuhan

- Node.js
- Backend Orderly (branch `backend`) yang berjalan di `http://localhost:3000`
- PostgreSQL (dipakai backend)

## Cara menjalankan

1. Jalankan backend. Salin `.env.example` menjadi `.env`, isi datanya, lalu:

   ```bash
   npm install
   npm run migration:run
   npm run dev
   ```

2. Jalankan frontend:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

3. Buka `http://localhost:5173/petugas/login`.

Permintaan ke `/api` diteruskan ke backend lewat proxy di `vite.config.ts`.

Akun staff dibuat langsung di database. Tidak ada halaman registrasi.

## Uji PWA

```bash
npm run build
npm run preview
```

Buka `http://localhost:4173`.

## Alur uji

1. Login sebagai staff, tambah kategori, menu, dan meja.
2. Ubah menu menjadi tersedia.
3. Di halaman Meja, buka halaman meja, lalu pesan.
4. Di dashboard, proses pesanan dan lihat statusnya berubah di sisi pelanggan.

## Struktur folder

```text
frontend/src/
├─ api/          komunikasi dengan backend
├─ cart/         keranjang
├─ components/   komponen bersama
├─ lib/          fungsi bantu
├─ pages/        halaman pelanggan
├─ staff/        dashboard penjual
└─ types/        tipe TypeScript
```
## Tim

- Ajeng: frontend
- Zidan: backend