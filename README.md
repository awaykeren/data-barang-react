# Data Barang React

Frontend aplikasi **Data Barang**: login dengan JWT, dashboard ringkasan, kelola barang dan kategori, upload foto, serta catat barang masuk/keluar.

Dibuat dengan React 19, Vite, React Router, Axios, dan Bootstrap 5.

## Fitur

- Login dan logout dengan JWT, plus **refresh token otomatis** saat token kedaluwarsa
- **Role admin dan staf**: staf hanya bisa melihat data dan mencatat transaksi
- **Dashboard**: jumlah barang, total stok, nilai persediaan, stok menipis, grafik barang masuk/keluar 7 hari, dan transaksi terbaru
- **Barang**: tambah, edit, hapus, dengan **cari**, **filter kategori**, **urutkan kolom**, dan **pagination**
- **Upload foto barang** dengan pratinjau sebelum disimpan
- **Kategori barang**
- **Transaksi barang masuk/keluar**. Stok berubah otomatis, dan barang keluar melebihi stok ditolak
- **Notifikasi** sukses/gagal, dan pesan error validasi di bawah tiap kolom form

## Kebutuhan

- Node.js 20 atau lebih baru
- Backend [data-barang-api](https://github.com/awaykeren/data-barang-api) (Laravel + JWT) yang berjalan di `http://localhost:8000/api`

Alamat backend diatur di [src/services/api.js](src/services/api.js). Cara memasang backend ada di README repo tersebut.

## Menjalankan

```bash
npm install
npm run dev
```

Buka alamat yang muncul di terminal (biasanya `http://localhost:5173`). Pastikan backend sudah jalan lebih dulu.

### Akun contoh

| Email | Password | Role |
|---|---|---|
| `admin@example.com` | `password` | admin |
| `staf@example.com` | `password` | staf |

## Halaman

| Alamat | Halaman |
|---|---|
| `/login` | Login |
| `/` | Dashboard |
| `/barang` | Data barang |
| `/kategori` | Kategori |
| `/transaksi` | Barang masuk/keluar |

## Struktur folder

```
src/
├── components/
│   ├── Layout.jsx          navbar dan menu
│   ├── ProtectedRoute.jsx  halaman yang butuh login
│   ├── Pagination.jsx      tombol halaman (dipakai ulang)
│   ├── BarangForm.jsx      form barang dan foto
│   └── BarangTable.jsx     tabel, cari, filter, urutkan
├── contexts/
│   ├── AuthContext.jsx     status login dan role
│   └── ToastContext.jsx    notifikasi
├── pages/                  Login, Dashboard, Barang, Kategori, Transaksi
├── services/
│   ├── api.js              Axios, token, dan refresh token otomatis
│   └── ...Service.js       pemanggilan endpoint per fitur
└── utils/                  format Rupiah/tanggal, pesan error
```

## Urutan materi

Setiap fitur dibuat di commit terpisah, jadi bisa dipelajari satu per satu dengan `git log`:

1. Cari barang (debounce)
2. Pagination
3. Urutkan kolom
4. Notifikasi toast dan error per kolom
5. Kategori barang dan menu navbar
6. Upload foto (FormData)
7. Refresh token (interceptor Axios)
8. Role admin dan staf
9. Transaksi barang masuk/keluar
10. Dashboard ringkasan

## Perintah lain

- `npm run build`: build untuk produksi ke folder `dist`
- `npm run preview`: menjalankan hasil build
- `npm run lint`: cek kode dengan Oxlint
