# WebSekre

A full-stack secretariat administration web app built for BEM Sekolah Vokasi (BEM SV) with a Laravel 12 REST API (`backend/`) and a React 19 + Vite SPA (`frontend/`). It replaces manual tracking across five cabinet workflows: letter requests with atomic auto-numbering, proposal and LPJ reviews with file versioning, room and equipment borrowing, activity permits (SIK), and document signature requests.

![WebSekre dashboard screen](docs/screenshots/dashboard.png)

## Features

- Authentication and RBAC (`Laravel Sanctum`): token-based login, logout, and profile endpoints across four roles (`divisi`, `admin_sekre`, `pimpinan`, `superadmin`) with division scoping.
- Letter requests (`Surat Menyurat`): submission with recipient and delegation metadata, division-scoped review, and atomic official reference numbering (`NNN/SV/BEM-SV/YYYY`) via `App\Services\LetterNumberService` using `Cache::lock`, `DB::transaction` with `lockForUpdate()`, and database unique constraints.
- Proposals and LPJ (`Proposal & LPJ`): file upload, version history (`ProposalVersion`), review verdicts (`ProposalReview`), and revision resubmission restricted to `needs_revision` items.
- Inventory and borrowing (`Peminjaman` & `Data Inventaris`): room and equipment master data CRUD (`superadmin` write access on API) plus borrowing request submission, review, and document attachment support.
- Activity permits (`Surat Izin Kegiatan / SIK`): event schedule, location, audience, participant count, and PIC submission with secretary review.
- Signature requests (`Pengajuan Tanda Tangan`): draft file upload, target signer assignment, review, and signed document upload.
- Audit trail (`RequestHistory`): polymorphic status-change log across submitted requests.
- Dashboard (`GET /api/dashboard/stats`): aggregated counts across all five modules and recent activity feed.

## Screenshots

### Authentication and Dashboard

![WebSekre login screen](docs/screenshots/login.png)

### Administrative Workflows

![Letter Requests list screen](docs/screenshots/surat.png)

![Proposals and LPJ list screen with version and status filters](docs/screenshots/proposal.png)

![Borrowing Requests list screen](docs/screenshots/peminjaman.png)

![Activity Permits list screen](docs/screenshots/sik.png)

![Signature Requests list screen](docs/screenshots/ttd.png)

![Inventory Master Data management screen](docs/screenshots/inventory.png)

### Mobile Layout (390x844)

| Login View | Dashboard View |
| :---: | :---: |
| <img src="docs/screenshots/mobile-login.png" alt="WebSekre mobile login view" width="280" /> | <img src="docs/screenshots/mobile-dashboard.png" alt="WebSekre mobile dashboard view at 390x844" width="280" /> |

## Tech Stack

| Layer | Technology | Version in Repo |
| --- | --- | --- |
| Backend API | PHP, Laravel, Laravel Sanctum | `^8.2`, `^12.0`, `^4.0` |
| Database | SQLite (default `.env.example`) or MySQL | Laravel migrations |
| Testing | PHPUnit | `^11.5.50` |
| Frontend | React, React Router DOM, Axios | `^19.2.8`, `^7.18.3`, `^1.20.0` |
| Styling & Icons | Tailwind CSS (`@tailwindcss/vite`), Lucide React | `^4.3.3`, `^1.39.0` |
| Build & Lint | Vite, Oxlint | `^8.2.2`, `^1.79.0` |

## Architecture and API Overview

Vite proxies `/api` and `/storage` requests to `http://127.0.0.1:8000` during local development (`frontend/vite.config.js`).

| Prefix | Public / Role Access | Key Operations |
| --- | --- | --- |
| `/api/auth` | `register`, `login` public; `logout`, `me` (`auth:sanctum`) | Token issuance, revocation, current user + division |
| `/api/dashboard/stats` | `auth:sanctum` | Module totals, pending/active counts, recent activity |
| `/api/letter-requests` | `POST` (`divisi`), `review` (`admin_sekre`, `superadmin`) | List, submit, detail, approve with auto letter number |
| `/api/proposals` | `POST` & `revision` (`divisi`), `review` (`admin_sekre`, `superadmin`) | List, submit file, review, submit revised version |
| `/api/inventory` | `GET` (`auth:sanctum`), write (`superadmin`) | Master items, rooms, and categories |
| `/api/borrowing-requests` | `POST` (`divisi`), `review` (`admin_sekre`, `superadmin`) | List, submit items/room, detail, review |
| `/api/activity-permits` | `POST` (`divisi`), `review` (`admin_sekre`, `superadmin`) | List, submit SIK, detail, review |
| `/api/signature-requests` | `POST` (`divisi`), `review` (`admin_sekre`, `superadmin`) | List, submit draft, detail, upload signed file |

## Project Structure

```text
WebSekre/
|-- backend/
|   |-- app/
|   |   |-- Http/Controllers/Api/      # 8 REST API controllers
|   |   |-- Models/                    # 15 Eloquent models
|   |   `-- Services/
|   |       `-- LetterNumberService.php
|   |-- database/
|   |   |-- migrations/                # 14 schema migrations
|   |   `-- seeders/
|   |       |-- DatabaseSeeder.php     # 2 BPH units, 7 ministries, 15 dirjen, sample data
|   |       `-- InventorySeeder.php
|   |-- routes/api.php
|   `-- tests/
|       |-- Feature/                   # ApiFlowTest, Phase2ApiFlowTest, Phase3ApiFlowTest
|       `-- Unit/                      # LetterNumberServiceTest
|-- docs/
|   `-- screenshots/                   # Desktop (1440x900) and mobile (390x844) captures
|-- frontend/
|   |-- src/
|   |   |-- components/                # Layout, ProtectedRoute
|   |   |-- contexts/                  # AuthContext
|   |   |-- lib/api.js                 # Axios instance + Bearer token interceptor
|   |   `-- pages/                     # 13 route pages across 6 modules + login/dashboard
|   `-- vite.config.js                 # Dev proxy to http://127.0.0.1:8000
|-- LICENSE                            # MIT License
`-- README.md
```

## Getting Started

Requirements: PHP `>= 8.2` with SQLite or MySQL extensions, Composer, Node.js, and npm.

### 1. Backend Setup

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
# On Windows PowerShell: New-Item database/database.sqlite
touch database/database.sqlite
php artisan migrate --seed
php artisan serve --host=127.0.0.1 --port=8000
```

If using MySQL instead of SQLite, update `DB_CONNECTION` and the `DB_*` variables in `backend/.env` before running `migrate --seed`.

### 2. Frontend Setup

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (default `http://localhost:5173`).

### Seeded Demo Accounts

All accounts created by `DatabaseSeeder.php` use the password `password`:

| Role | Email | Unit / Division |
| --- | --- | --- |
| `superadmin` | `superadmin@bemsv.ac.id` | Badan Pengurus Harian (BPH) |
| `pimpinan` | `presiden@bemsv.ac.id` | Badan Pengurus Harian (BPH) |
| `admin_sekre` | `sekjen@bemsv.ac.id` | Sekretariat Jenderal |
| `admin_sekre` | `sekre.psdm@bemsv.ac.id` | Dirjen PSDM |
| `admin_sekre` | `sekre.brandsi@bemsv.ac.id` | Dirjen Brandsi |
| `divisi` | `psdm@bemsv.ac.id` | Dirjen PSDM |
| `divisi` | `brandsi@bemsv.ac.id` | Dirjen Brandsi |
| `divisi` | `ekraf@bemsv.ac.id` | Dirjen Ekraf |

## Checks Run

Verified locally with PHP `8.3.31`, SQLite, Vite `8.2.2`, and headless Chrome:

- `php artisan migrate:fresh --seed --force` applied all 14 migrations and seeded sample records cleanly.
- `php artisan test`: `23 passed` (`84` assertions, `1.56s`, `0` failures).
- `frontend` `npm run build` succeeded in `690ms`.
- `frontend` `npm run lint` (`oxlint`) reported `57` warnings and `0` errors.
- Headless Chrome logged in as `superadmin@bemsv.ac.id` and rendered all 10 screenshots across login, dashboard, surat, proposal, peminjaman, SIK, TTD, inventory, mobile login, and mobile dashboard with zero console errors and zero failed network requests.
- Desktop views (`1440px`), mobile dashboard (`390px`), and mobile `/login` (`390px`) rendered with zero horizontal overflow.

## Known Limitations

These reflect the current repository state and are listed for transparency:

- The sidebar exposes `Data Inventaris` to `admin_sekre`, while API write routes (`POST`/`PUT`/`DELETE /api/inventory`) allow `superadmin` only.
- `frontend/src/pages/LoginPage.jsx` contains placeholder `href="#"` admin WhatsApp links and `frontend/index.html` retains `<title>frontend</title>`.
- `frontend/src/components/Layout.jsx` renders a static `Profile` sidebar entry that does not navigate anywhere.
- One-off patch/helper scripts remain in `backend/` (`create_db.php`, `patch_tests*.php`) and `frontend/` (`fix_*.cjs`, `patch*.cjs`).

## License

MIT License. See [LICENSE](LICENSE).

## Author

Built by [bgsAlan](https://github.com/bgsAlan) (git commits under `Bagas Alan`).
