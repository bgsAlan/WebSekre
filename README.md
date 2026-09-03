# WebSekre

WebSekre adalah sebuah aplikasi berbasis web yang bertujuan untuk memfasilitasi dan mengelola berbagai urusan administrasi dan pengajuan ke kabinet sekretaris. Aplikasi ini mendigitalisasi proses administrasi, mulai dari pengajuan proposal, surat-menyurat, hingga peminjaman barang internal.

## 🌟 Fitur Utama

- **Pengajuan Proposal:** Memudahkan alur pengajuan dan persetujuan proposal.
- **Surat-Menyurat:** Manajemen dan pelacakan surat atau pengajuan surat baru.
- **Peminjaman Barang Internal:** Sistem pencatatan dan persetujuan peminjaman inventaris.

## 🚀 Teknologi yang Digunakan

Aplikasi ini menggunakan arsitektur pemisahan _Frontend_ dan _Backend_:

- **Frontend:** React.js, Vite, Tailwind CSS
- **Backend:** Laravel (PHP)

## 📁 Struktur Proyek

- `/frontend` - Source code antarmuka pengguna (UI).
- `/backend` - Source code API dan logika bisnis.

## 🛠️ Panduan Instalasi Lokal

Ikuti langkah-langkah berikut untuk menjalankan proyek di mesin lokal Anda.

### Persyaratan Sistem

- PHP & Composer
- Node.js & npm
- Database Server (MySQL/MariaDB, dll)

### Setup Backend

1. Masuk ke folder backend:
   ```bash
   cd backend
   ```
2. Install dependensi composer:
   ```bash
   composer install
   ```
3. Siapkan file environment:
   ```bash
   cp .env.example .env
   ```
   _(Jangan lupa atur konfigurasi database `DB\__`di file`.env`)\*
4. Generate key aplikasi:
   ```bash
   php artisan key:generate
   ```
5. Jalankan migrasi database:
   ```bash
   php artisan migrate
   ```
6. Jalankan server backend:
   ```bash
   php artisan serve
   ```

### Setup Frontend

1. Buka terminal baru dan masuk ke folder frontend:
   ```bash
   cd frontend
   ```
2. Install dependensi npm:
   ```bash
   npm install
   ```
3. Jalankan server frontend:
   ```bash
   npm run dev
   ```
   _(Akses melalui link yang muncul di terminal, biasanya `http://localhost:5173`)_

## 📜 Lisensi

Lihat file [LICENSE](./LICENSE) untuk detail lisensi.
