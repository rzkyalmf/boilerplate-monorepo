# Catatan Reset Monorepo ke Boilerplate

## Tujuan
Mengubah monorepo hasil copy project production menjadi boilerplate yang bersih, reusable, dan aman untuk dikembangkan ulang.

## Kondisi Repository Saat Ini

### Struktur utama
- Workspace: `apps/*` dan `packages/*`
- Apps aktif: `api`, `web`, `platform`, `admin`
- Packages aktif: `ui`, `shared-utils`, `diagnosis-ui`
- Tooling utama: `pnpm`, `biome`, `husky`, `docker-compose`

### Indikasi masih “project jadi”, belum boilerplate
- Banyak domain bisnis spesifik: diagnosis, course, ebook, affiliate, certificate
- Schema database sangat besar dan domain-specific
- Ada artifact build di source repo (`dist`)
- Ada konfigurasi infrastruktur domain produksi (`ithbi.com`, subdomain, SSL path)
- Ada file lock manager ganda (`pnpm-lock.yaml` + `apps/api/package-lock.json`)
- Ada file environment lokal (`.env`) di root

## Rekomendasi: Dipertahankan

### Fondasi monorepo
- `pnpm-workspace.yaml`
- `package.json` root (scripts lint/dev sebagai baseline)
- `biome.json`
- `.gitignore`, `.dockerignore`
- `.husky/pre-commit` (opsional tetap dipakai untuk quality gate)

### Fondasi app/package reusable
- Struktur folder app (`apps/web`, `apps/platform`, `apps/admin`, `apps/api`) sebagai shell
- Library reusable di `packages/ui` dan `packages/shared-utils`
- Integrasi router + query stack pada frontend (bisa dipertahankan sebagai base arsitektur)
- Dockerfile per app (tetap dipakai, lalu di-generalize env/arg)

## Rekomendasi: Dihapus / Di-reset

### 1) Artifact & sampah hasil copy/build
- Seluruh `dist` di semua app
- Seluruh `node_modules` (root, app, packages)
- `apps/api/package-lock.json` (karena project memakai pnpm)
- `routeTree.gen.ts` yang generated (biarkan regenerate)

### 2) Data/domain bisnis spesifik
- Semua fitur domain di frontend:
  - `apps/admin/src/features/*` (course, diagnosis, ebook, users, certificate, dst)
  - `apps/platform/src/features/*` (course, mizaj-scanner, ebook, certificate, affiliate, dst)
  - `apps/web/src/features/*` yang spesifik mizaj/diagnosis/content project lama
- Routing domain spesifik pada `apps/*/src/routes/*` yang berisi halaman bisnis lama

### 3) Backend domain spesifik
- Module service/repo/router domain lama di `apps/api/src`:
  - affiliate, certificate, content-link, course, diagnosis, ebook, transaction, dll
- `apps/api/prisma/schema.prisma` dirombak total ke schema minimal boilerplate
- Migrations lama di `apps/api/prisma/migrations/*` dihapus, ganti baseline baru

### 4) Aset & branding spesifik
- File brand lama di `public/` tiap app (logo/sample lama)
- `CertificateTemplate.pdf` jika bukan bagian boilerplate generic

### 5) Infrastruktur produksi spesifik
- `nginx-ithbi.conf` (domain + SSL path production)
- Nama volume/domain spesifik di `docker-compose.yml` (contoh `ithbi_db_restore`)
- Semua referensi hostname/domain lama di config runtime

### 6) Environment & keamanan
- `.env` lokal jangan dijadikan baseline boilerplate
- Ganti dengan `.env.example` berisi placeholder aman
- Rotasi semua secret jika sebelumnya sempat dipakai di environment nyata

## Kandidat Konten yang Perlu Dibuat Ulang Setelah Reset
- Prisma schema minimal (contoh: `User`, `Session` atau model dasar yang netral)
- Endpoint API dasar (health check + auth minimal)
- Halaman frontend minimal:
  - landing sederhana
  - login placeholder
  - dashboard kosong
- Seed data dummy generik (bukan data domain lama)

## Strategi Reset yang Disarankan

### Opsi A (paling aman): “Hard reset domain, keep skeleton”
- Pertahankan struktur folder app/package + tooling
- Hapus semua fitur/domain bisnis lama
- Sisakan halaman dan endpoint minimal
- Cocok jika ingin cepat dipakai tim dengan arsitektur yang sudah familiar

### Opsi B (lebih bersih): “Re-init app inti”
- Pertahankan root monorepo + packages reusable
- Re-init isi `apps/*/src` ke template minimal
- Rewrite total `apps/api/prisma` + router
- Cocok jika ingin boilerplate benar-benar netral

## Checklist Review Sebelum Eksekusi Perubahan
- Tentukan app mana yang tetap dipertahankan: `web`, `platform`, `admin`, `api` (semua atau sebagian)
- Tentukan package domain-specific yang ikut dihapus (`packages/diagnosis-ui`)
- Tentukan kebutuhan minimal boilerplate:
  - auth perlu/tidak
  - database perlu/tidak
  - docker perlu/tidak
- Setujui strategi reset: Opsi A atau Opsi B

## Ringkasan Saran Saya
Jika target kamu adalah boilerplate yang tetap cepat dipakai, pilih **Opsi A** dulu:
- cepat bersih dari domain lama
- risiko lebih kecil terhadap konfigurasi monorepo
- nanti bisa ditingkatkan ke Opsi B bertahap jika ingin lebih netral lagi
