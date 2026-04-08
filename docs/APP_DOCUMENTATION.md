# Dokumentasi Aplikasi Mebel

## 1. Gambaran singkat

Aplikasi ini dibagi menjadi 3 area:

- Umum: lihat landing page, katalog, detail produk, klik WhatsApp, dan buka lokasi workshop.
- User login: semua akses umum + bisa memberi ulasan.
- Admin: kelola kategori, katalog, ulasan, pengaturan toko, lokasi, dan metode pembayaran.
- Admin: kelola kategori, katalog, ulasan, testimoni foto, pengaturan toko, lokasi, metode pembayaran, dan section tentang.

Tujuan struktur ini adalah supaya alur coding tetap konsisten dan mudah diperbaiki saat ada request baru.

## 2. Teknologi

- Frontend: React JS + Vite + Tailwind CSS
- Backend: Node.js + Express
- Database: PostgreSQL
- Auth: JWT
- Upload media: Multer + folder `backend/uploads/media`
- Styling: Tailwind CSS dengan susunan section ala ecommerce modern

Catatan desain:

- Struktur landing page terinspirasi jenis section yang tersedia di Tailwind Plus Ecommerce seperti store navigation, product lists, category previews, incentives, dan reviews.
- Kode di project ini ditulis ulang untuk kebutuhan aplikasi Anda, bukan menyalin snippet berlisensi.

## 3. Struktur folder

```text
mebel_jati_bintang/
|-- backend/
|   |-- migrations/
|   |-- seeds/
|   `-- src/
|-- docs/
|   `-- APP_DOCUMENTATION.md
|-- frontend/
|   |-- public/
|   `-- src/
`-- package.json
```

## 4. Cara kerja aplikasi

### Umum

1. Pengunjung membuka landing page.
2. Pengunjung melihat katalog atau detail produk.
3. Pengunjung bisa klik tombol WhatsApp untuk bertanya atau konsultasi.
4. Pengunjung bisa klik tombol lokasi jika ingin melihat workshop atau titik toko di Maps.
5. Admin melanjutkan proses pesanan langsung lewat WhatsApp.

### User

1. User daftar akun dengan no hp, password, nama, alamat, kecamatan, kabupaten, dan provinsi.
2. User login.
3. User bisa menulis ulasan pada halaman detail produk.
4. Ulasan masuk ke admin dan menunggu persetujuan.

### Admin

1. Admin login.
2. Admin membuka dashboard.
3. Admin menambah kategori.
4. Admin menambah katalog produk.
5. Admin mengelola ulasan.
6. Admin mengubah pengaturan toko seperti nama toko, WA, email, alamat, deskripsi hero, dan link lokasi.
7. Admin mengelola metode pembayaran beserta logo.
8. Admin dapat tambah, edit, dan hapus data penting langsung dari dashboard.
9. Admin dapat menambah testimoni foto dan section tentang tanpa harus menunggu ulasan user.

## 5. Instalasi

### Persiapan

- Install Node.js 18+ atau 20+
- Install PostgreSQL
- Buat database baru, misalnya `mebel_jati_bintang`

### Backend

1. Masuk ke folder `backend`
2. Copy `.env.example` menjadi `.env`
3. Isi:

```env
PORT=4000
DATABASE_URL=postgresql://postgres:password@localhost:5432/mebel_jati_bintang
JWT_SECRET=isi_dengan_secret_aman
```

### Install dependency

Dari root project:

```bash
npm install
npm --prefix frontend install
npm --prefix backend install
```

### Jalankan migration dan seed

```bash
npm --prefix backend run migrate
npm --prefix backend run seed
```

### Jalankan project

```bash
npm run dev
```

Kalau hanya ingin backend:

```bash
npm --prefix backend run dev
```

Kalau hanya ingin frontend:

```bash
npm --prefix frontend run dev
```

URL default:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:4000`

## 6. Akun contoh

- Admin
  - No HP: `628111111111`
  - Password: `admin123`
- User
  - No HP: `628222222222`
  - Password: `user12345`

Ganti password contoh ini sebelum dipakai produksi.

## 7. Database utama

Tabel yang dibuat:

- `users`
- `categories`
- `products`
- `reviews`
- `site_settings`
- `payment_methods`
- `testimonials`
- `about_sections`
- `migrations`

## 8. Pola coding agar konsisten

Prinsip sederhana yang dipakai:

- Halaman publik, auth, dan admin dipisah jelas.
- API call dikumpulkan lewat `frontend/src/modules/api.js`
- Auth state disimpan di `frontend/src/modules/auth/AuthContext.jsx`
- Query umum backend dipusatkan supaya tidak berulang.
- Utility kecil seperti `slugify`, `ok`, `fail` dipisah agar mudah dipakai ulang.
- Komponen publik seperti rating, kartu produk, CTA WhatsApp, dan metode pembayaran dipusatkan di `frontend/src/modules/components.jsx`
- Semua upload gambar diarahkan ke folder yang sama: `backend/uploads/media`

Aturan saat ada request baru:

1. Tentukan fitur masuk ke area mana: umum, user, atau admin.
2. Tambah endpoint backend dulu jika butuh data baru.
3. Tambah tampilan frontend setelah API jelas.
4. Kalau butuh tabel baru, buat file migration baru, jangan edit migration lama yang sudah dipakai.
5. Kalau ada logika berulang, pindahkan ke helper atau module, jangan copy-paste.

## 9. Contoh membenahi aplikasi saat ada request

### Contoh 1: admin ingin edit produk

Yang dibenahi:

- Backend: gunakan route `PUT /api/admin/products/:id`
- Frontend: pilih tombol `Edit` pada list produk, ubah form, lalu simpan
- Dokumentasi: update bagian fitur admin

Cara berpikirnya:

- Jangan ubah file acak.
- Cari file yang memang bertanggung jawab pada produk.
- Jika fitur produk makin besar, pecah `frontend/src/pages.jsx` menjadi folder per halaman.

### Contoh 2: user ingin favorit produk

Yang dibenahi:

- Buat tabel `favorites`
- Tambah endpoint tambah/hapus favorit
- Tambah tombol favorit di katalog dan detail produk
- Tambah halaman akun untuk daftar favorit

### Contoh 3: ingin ganti tampilan admin pakai template yang sudah ada

Langkah aman:

1. Biarkan folder template asli tetap terpisah.
2. Ambil hanya layout yang dibutuhkan: sidebar, header, card, table.
3. Pindahkan bertahap ke folder baru khusus admin.
4. Jangan salin semua demo template karena akan membuat project berat dan susah dipelajari.

## 10. Maintenance singkat

Checklist rutin:

- Cek endpoint yang error setelah perubahan.
- Jalankan build frontend dan backend.
- Pastikan migration baru berhasil.
- Cek role:
  - umum tidak bisa review
  - user bisa review
  - admin bisa CRUD data
- Cek tombol WhatsApp masih memakai nomor yang benar.
- Cek tombol lokasi masih mengarah ke link yang benar.
- Cek rating rata-rata bintang ikut berubah saat ulasan baru disetujui.
- Cek metode pembayaran aktif tampil di landing page, katalog, dan detail produk.
- Cek upload gambar berhasil dan file masuk ke `backend/uploads/media`
- Cek testimoni foto dan section tentang tampil di halaman publik setelah diubah admin.

Kalau ada bug:

1. Reproduksi bug dulu.
2. Tentukan bug ada di frontend, backend, atau database.
3. Perbaiki akar masalah, bukan hanya gejalanya.
4. Jalankan ulang fitur terkait.
5. Catat perubahan di dokumentasi bila memengaruhi cara pakai.

## 11. Saran pengembangan berikutnya

- Tambah edit kategori, produk, dan metode pembayaran
- Tambah pencarian katalog
- Tambah pagination
- Tambah grafik dashboard statistik lebih lengkap
- Pecah file frontend besar menjadi folder modular per fitur

## 12. File penting untuk dipelajari dulu

- `frontend/src/App.jsx`
- `frontend/src/pages.jsx`
- `frontend/src/modules/api.js`
- `frontend/src/modules/auth/AuthContext.jsx`
- `backend/src/server.js`
- `backend/src/auth.js`
- `backend/src/runMigrations.js`
