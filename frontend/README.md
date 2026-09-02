# Frontend Documentation - WebSekre

Repositori ini berisi kode *frontend* untuk aplikasi WebSekre, sebuah antarmuka web modern yang digunakan untuk mengelola administrasi kesekretariatan. Aplikasi ini dibangun sebagai *Single Page Application* (SPA) menggunakan **React** dan **Vite**.

## 🚀 Teknologi Utama

- **Library UI:** React 19
- **Build Tool:** Vite 8
- **Routing:** React Router v7
- **Styling:** Tailwind CSS 4
- **HTTP Client:** Axios
- **Icons:** Lucide React
- **State Management:** React Context API (untuk Autentikasi)

---

## 📂 Struktur Direktori

Berikut adalah struktur utama di dalam folder `src/`:

- `assets/` - Berisi file statis (gambar, ikon, dll).
- `components/` - Komponen *reusable* (seperti `Layout`, `ProtectedRoute`, UI komponen lainnya).
- `contexts/` - Berisi Context API, terutama `AuthContext.jsx` untuk manajemen *state* login/otentikasi.
- `lib/` - Berisi fungsi-fungsi utilitas atau konfigurasi *helper* (seperti konfigurasi instance Axios).
- `pages/` - Berisi komponen-komponen halaman (seperti `DashboardPage`, `LoginPage`, dll).

---

## 🗺️ Routing & Pages

Aplikasi ini menggunakan `react-router-dom` dengan sistem otorisasi halaman.

### Public Routes
Hanya bisa diakses ketika belum login (jika sudah login akan dialihkan ke dashboard).
- `/login` : Halaman Autentikasi.

### Protected Routes
Wajib memiliki token login yang valid (dijaga oleh komponen `ProtectedRoute`).
- `/dashboard` : Halaman utama, menampilkan statistik dan ringkasan (*DashboardPage*).
- `/surat` : Manajemen dan list pengajuan surat (*LetterRequestsPage*).
- `/surat/:id` : Detail pengajuan surat.
- `/proposal` : Manajemen dan list proposal (*ProposalsPage*).
- `/proposal/:id` : Detail proposal.
- `/borrowing-requests` : Pengajuan peminjaman ruangan/barang.
- `/borrowing-requests/:id` : Detail pengajuan peminjaman.
- `/activity-permits` : Pengajuan Surat Izin Kegiatan (SIK).
- `/activity-permits/:id` : Detail SIK.
- `/signature-requests` : Pengajuan permohonan tanda tangan.
- `/signature-requests/:id` : Detail permohonan tanda tangan.
- `/inventory` : List inventaris (ruangan dan barang).

---

## 🔐 Manajemen Autentikasi (Authentication)

Autentikasi dikelola oleh `AuthContext`.
- Context ini bertugas memeriksa token di *local storage* (atau *cookies*), melakukan *fetching* profil pengguna dari backend (melalui endpoint `/api/auth/me`), dan menyediakan fungsi `login` dan `logout` secara global ke seluruh komponen.
- Axios biasanya diatur (melalui interceptor) untuk secara otomatis menyematkan header `Authorization: Bearer <token>` pada setiap *request* yang membutuhkan token otentikasi.

---

## 🛠️ Instalasi & Pengembangan Lokal

Ikuti langkah-langkah di bawah ini untuk menjalankan frontend secara lokal:

1. Buka terminal dan masuk ke folder `frontend`:
   ```bash
   cd frontend
   ```

2. Instal seluruh *dependencies*:
   ```bash
   npm install
   ```
   *Note: Jika menggunakan package manager lain seperti `yarn` atau `pnpm`, silakan sesuaikan perintahnya.*

3. Sesuaikan *Environment Variables* (Opsional):
   Jika URL API backend bukan `http://localhost:8000`, buat file `.env` (berdasarkan `.env.example` jika ada) dan atur URL API, misal:
   ```env
   VITE_API_BASE_URL=http://localhost:8000/api
   ```

4. Jalankan *development server*:
   ```bash
   npm run dev
   ```

5. Akses aplikasi melalui *browser* pada tautan yang diberikan di terminal (biasanya `http://localhost:5173`).

---

## 📦 Build untuk Production

Untuk melakukan kompilasi proyek agar siap di-*deploy* ke *server production*:

```bash
npm run build
```
Hasil *build* akan berada di dalam folder `dist/`. Anda dapat menggunakan server statis (seperti Nginx, Vercel, Netlify, atau Node.js static server) untuk menjalankan folder `dist/` tersebut. Anda juga bisa meninjaunya dengan perintah `npm run preview`.
