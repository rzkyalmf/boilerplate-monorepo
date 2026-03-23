# API Development Guide

Panduan ini dibuat untuk menjaga codebase `apps/api` tetap konsisten, rapi, dan mudah dikembangkan.

Untuk versi ringkas command harian, lihat `apps/api/DEV_CHEATSHEET.md`.
Untuk template prompt AI tim, lihat `apps/api/AI_PROMPT_PLAYBOOK.md`.

## 1. Prinsip Utama

- Utamakan konsistensi struktur folder.
- Hindari membuat folder/konvensi baru tanpa alasan yang jelas.
- Gunakan generator agar pola module seragam.
- Validasi perubahan sebelum merge.

## 2. Kapan Pakai Style Module

### `--style module`

Gunakan untuk:

- prototyping endpoint cepat,
- flow non-database (in-memory/simple),
- module yang belum perlu persistence Prisma.

### `--style module-prisma`

Gunakan untuk:

- module CRUD yang terhubung ke database,
- fitur production yang butuh Prisma model.

Catatan:

- `module-prisma` adalah default utama untuk fitur berbasis DB.
- `module` tetap dipertahankan sebagai mode ringan agar tidak blocking saat eksplorasi awal.

## 3. Cara Pakai Script Generator

Semua perintah dijalankan dari root monorepo.

### Generate module biasa

```bash
pnpm api:module:generate --name users --style module
```

### Generate module prisma

```bash
pnpm api:module:generate --name users --style module-prisma --prisma-model User
```

### Dry run (wajib sebelum generate nyata)

```bash
pnpm api:module:generate --name users --style module --dry-run
pnpm api:module:generate --name users --style module-prisma --prisma-model User --dry-run
```

### Opsi penting

- `--name`: nama module (kebab-case direkomendasikan).
- `--style`: `module` | `module-prisma` | alias lama `legacy` | `legacy-di`.
- `--prisma-model`: wajib untuk `module-prisma`.
- `--path`: override path route.
- `--dry-run`: preview file yang akan dibuat/diubah tanpa menulis file.

## 4. Konvensi Struktur Folder API

Struktur utama saat ini:

- `src/modules/*` untuk feature module.
- `src/application/communications/*` untuk service komunikasi lintas module (mail/storage).
- `src/infrastructure/communications/*` untuk client infra (resend/s3).
- `src/shared/*` untuk komponen lintas layer (contoh: error standar).

## 5. Konvensi Helpers (Agar Tidak Berantakan)

Saat ini di `apps/api/src` belum wajib membuat folder helper bila belum ada kebutuhan.

Jika helper pertama dibutuhkan, gunakan aturan berikut:

- `src/application/helpers/*` untuk helper yang terkait use-case/domain aplikasi.
- `src/shared/helpers/*` untuk helper generic lintas layer.

Aturan:

- Jangan membuat lokasi helper baru di luar dua path di atas tanpa keputusan tim.
- Jangan membuat folder kosong hanya untuk jaga-jaga.

## 6. Aturan Prisma

- Gunakan shared client dari `apps/api/utils/prisma.ts`.
- Hindari membuat `new PrismaClient()` tersebar di banyak file.
- Untuk module generated `module-prisma`, repository sudah diarahkan memakai shared client.
- Template seed otomatis digenerate dari schema via `pnpm api:seed:generate`.
- Untuk generate seed satu model saja, gunakan `pnpm api:seed:generate -- --model NamaModel`.
- Untuk jumlah data per model, gunakan `pnpm api:seed:generate -- --count 20` atau gabungkan dengan `--model`.
- Untuk seed sekali pakai dan mengembalikan file seed seperti semula, gunakan `pnpm api:seed:run-once -- --model NamaModel --cleanup`.
- Untuk relasi, generator mengisi foreign key berdasarkan ID seed model relasi (contoh pola `model-seed-1`, `model-seed-2`, dst).
- Seed tersedia di `apps/api/prisma/seed.ts`.
- Jalankan seed via `pnpm --filter api db:seed`.
- Gunakan seed untuk data uji manual/integrasi, bukan pengganti unit test.

## 7. Checklist Sebelum Merge

Dari root monorepo:

```bash
pnpm lint
pnpm --filter api test
pnpm --filter api --filter web --filter platform --filter admin run build
```

Jika lint gagal format:

```bash
pnpm lint:fix
```

## 8. Rule Perubahan Struktur

Saat butuh menambah folder/konvensi baru:

- jelaskan alasan teknisnya,
- cek apakah bisa mengikuti konvensi yang sudah ada,
- dokumentasikan perubahan di file ini.
