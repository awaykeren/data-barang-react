# Data Barang React

Frontend aplikasi **Data Barang**: login dengan JWT, lalu kelola data barang (tambah, lihat, edit, hapus) dari satu halaman dashboard.

Dibuat dengan React 19, Vite, React Router, Axios, dan Bootstrap 5.

## Fitur

- Login dan logout dengan token JWT (disimpan di `sessionStorage`)
- Halaman dashboard yang hanya bisa dibuka setelah login
- CRUD barang: kode, nama, harga (format Rupiah), dan stok

## Kebutuhan

- Node.js 20 atau lebih baru
- Backend [data-barang-api](https://github.com/awaykeren/data-barang-api) (Laravel + JWT) yang berjalan di `http://localhost:8000/api`

Alamat backend diatur di [src/services/api.js](src/services/api.js). Cara memasang backend dan akun login contohnya ada di README repo tersebut.

### Endpoint yang dipakai

| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/auth/login` | Login, mengembalikan `access_token` dan `user` |
| GET | `/auth/me` | Data pengguna yang sedang login |
| POST | `/auth/logout` | Logout |
| GET | `/barang` | Daftar barang |
| GET | `/barang/{id}` | Detail barang |
| POST | `/barang` | Tambah barang |
| PUT | `/barang/{id}` | Ubah barang |
| DELETE | `/barang/{id}` | Hapus barang |

## Menjalankan

```bash
npm install
npm run dev
```

Buka alamat yang muncul di terminal (biasanya `http://localhost:5173`). Pastikan backend sudah jalan lebih dulu.

## Struktur folder

```
src/
├── components/   BarangForm, BarangTable, ProtectedRoute
├── contexts/     AuthContext (status login)
├── pages/        Login, Dashboard, Barang
└── services/     api (Axios + token), authService, barangService
```

## Perintah lain

- `npm run build`: build untuk produksi ke folder `dist`
- `npm run preview`: menjalankan hasil build
- `npm run lint`: cek kode dengan Oxlint
