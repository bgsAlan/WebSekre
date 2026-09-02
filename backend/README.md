# Backend Documentation - WebSekre API

Repositori ini berisi backend untuk aplikasi WebSekre, sebuah sistem informasi untuk manajemen kesekretariatan. Backend ini dibangun menggunakan framework Laravel dan menyediakan RESTful API untuk dikonsumsi oleh frontend (React).

## 🚀 Teknologi Utama

- **Framework:** Laravel 11.x
- **Bahasa:** PHP 8.2+
- **Database:** MySQL / PostgreSQL
- **Autentikasi:** Laravel Sanctum (Token-based)
- **Role Management:** Middleware berbasis peran kustom

---

## 🗄️ Database Schema & Entities

Sistem ini memiliki beberapa entitas utama (terdapat di folder `app/Models` dan `database/migrations`):

1. **User & Authentication**
   - `User`: Menyimpan data pengguna, role (`superadmin`, `admin_sekre`, `divisi`), dll.
   - `Division`: Menyimpan master data divisi di organisasi.

2. **Letter Management (Surat Menyurat)**
   - `LetterRequest`: Pengajuan pembuatan atau nomor surat.
   - `LetterCategory` & `LetterCounter`: Master kategori dan auto-increment nomor surat.

3. **Proposal & LPJ**
   - `Proposal`: Pengajuan proposal acara/kegiatan.
   - `ProposalVersion`: Riwayat revisi dokumen proposal.
   - `ProposalReview`: Catatan review/revisi dari admin sekretaris.

4. **Inventory & Borrowing (Peminjaman Ruang/Barang)**
   - `Inventory` & `InventoryCategory`: Master data barang/ruangan yang bisa dipinjam.
   - `BorrowingRequest`: Data formulir pengajuan peminjaman.
   - `BorrowingItem`: Detail barang apa saja yang dipinjam dalam satu *request*.

5. **Activity Permits (Surat Izin Kegiatan)**
   - `ActivityPermit`: Pengajuan pembuatan SIK (Surat Izin Kegiatan).

6. **Signature Requests (Pengajuan Tanda Tangan)**
   - `SignatureRequest`: Pengajuan untuk meminta tanda tangan digital/cap basah pimpinan.

7. **History / Log**
   - `RequestHistory`: Menyimpan log aktivitas (status *created*, *reviewed*, *approved*, *rejected*) dari setiap pengajuan.

---

## 🔐 Authentication & Roles

API ini diamankan menggunakan **Laravel Sanctum**. Setiap request ke endpoint yang diproteksi harus menyertakan header:
```http
Authorization: Bearer {your_sanctum_token}
```

Terdapat dua kelompok *role* utama yang diatur melalui middleware:
- **`divisi`**: Bisa membuat pengajuan (`store`) dan melakukan revisi.
- **`admin_sekre` / `superadmin`**: Bisa me-review (`review`), menyetujui, atau menolak pengajuan.

---

## 📡 API Endpoints

Base URL: `http://localhost:8000/api`

Semua response umumnya mengembalikan format JSON standar.

### 1. Authentication (Public)
| Method | Endpoint | Deskripsi |
| --- | --- | --- |
| `POST` | `/auth/login` | Login user, mengembalikan token. |
| `POST` | `/auth/register` | Register user baru. |

### 2. Protected Auth (Requires Token)
| Method | Endpoint | Deskripsi |
| --- | --- | --- |
| `GET` | `/auth/me` | Mendapatkan profil user yang sedang login. |
| `POST` | `/auth/logout` | Revoke token dan logout. |

### 3. Dashboard
| Method | Endpoint | Deskripsi |
| --- | --- | --- |
| `GET` | `/dashboard/stats` | Statistik jumlah pengajuan (Pending, Approved, dll). |

### 4. Surat Menyurat (Letter Requests)
| Method | Endpoint | Role | Deskripsi |
| --- | --- | --- | --- |
| `GET` | `/letter-requests` | All | List semua pengajuan surat. |
| `POST` | `/letter-requests` | Divisi | Buat pengajuan surat baru. |
| `GET` | `/letter-requests/{id}` | All | Detail pengajuan surat. |
| `POST` | `/letter-requests/{id}/review`| Admin | Terima/Tolak pengajuan surat. |

### 5. Proposal
| Method | Endpoint | Role | Deskripsi |
| --- | --- | --- | --- |
| `GET` | `/proposals` | All | List pengajuan proposal. |
| `POST` | `/proposals` | Divisi | Buat pengajuan proposal baru. |
| `GET` | `/proposals/{id}` | All | Detail pengajuan proposal. |
| `POST` | `/proposals/{id}/review` | Admin | Review (Terima/Tolak/Revisi) proposal. |
| `POST` | `/proposals/{id}/revision` | Divisi | Submit revisi proposal (upload file baru).|

### 6. Peminjaman (Borrowing) & Inventory
| Method | Endpoint | Role | Deskripsi |
| --- | --- | --- | --- |
| `GET` | `/inventory` | All | List barang/ruangan yang tersedia. |
| `GET` | `/inventory/categories` | All | List kategori inventaris. |
| `GET` | `/borrowing-requests` | All | List pengajuan peminjaman. |
| `POST` | `/borrowing-requests` | Divisi | Buat pengajuan peminjaman. |
| `GET` | `/borrowing-requests/{id}`| All | Detail peminjaman. |
| `POST` | `/borrowing-requests/{id}/review`| Admin| Terima/Tolak peminjaman. |

### 7. Surat Izin Kegiatan (Activity Permits)
| Method | Endpoint | Role | Deskripsi |
| --- | --- | --- | --- |
| `GET` | `/activity-permits` | All | List SIK. |
| `POST` | `/activity-permits` | Divisi | Buat pengajuan SIK. |
| `GET` | `/activity-permits/{id}` | All | Detail SIK. |
| `POST` | `/activity-permits/{id}/review`| Admin | Terima/Tolak SIK. |

### 8. Pengajuan Tanda Tangan (Signature Requests)
| Method | Endpoint | Role | Deskripsi |
| --- | --- | --- | --- |
| `GET` | `/signature-requests` | All | List pengajuan tanda tangan. |
| `POST` | `/signature-requests` | Divisi | Buat pengajuan ttd. |
| `GET` | `/signature-requests/{id}`| All | Detail pengajuan ttd. |
| `POST` | `/signature-requests/{id}/review`| Admin| Terima/Tolak pengajuan ttd. |

---

## 🛠️ Instalasi & Pengembangan Lokal

1. Clone repositori dan masuk ke folder `backend`:
   ```bash
   cd backend
   ```
2. Instal *dependencies* dengan Composer:
   ```bash
   composer install
   ```
3. Salin file environment:
   ```bash
   cp .env.example .env
   ```
4. Sesuaikan kredensial koneksi database pada file `.env`.
5. Generate application key:
   ```bash
   php artisan key:generate
   ```
6. Jalankan migrasi dan seeder:
   ```bash
   php artisan migrate --seed
   ```
7. Buat symlink untuk storage folder (opsional, jika Anda menggunakan *file storage* lokal untuk upload file proposal dll):
   ```bash
   php artisan storage:link
   ```
8. Jalankan *development server*:
   ```bash
   php artisan serve
   ```
   *API siap digunakan di `http://localhost:8000/api`*
