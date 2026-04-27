# Feature Generator (`feature:generate`)

Panduan ini menjelaskan cara pakai script:

- `scripts/generate-feature.cjs`
- command: `pnpm feature:generate`

Script ini membuat template feature untuk app frontend:

- `admin`
- `platform`
- `web`

## Tujuan

Agar struktur feature baru konsisten di semua app, script ini otomatis membuat:

- folder `features/<nama-feature>/`
- file route `routes/<nama-feature>/index.tsx`
- update link ke halaman feature di `routes/playground/index.tsx`

## Pemakaian Dasar

Jalankan dari root monorepo.

```bash
pnpm feature:generate --app admin --name users
```

## Opsi CLI

- `--app` (wajib): target app
  - nilai valid: `admin`, `platform`, `web`
  - multi app: pisahkan dengan koma, contoh `admin,web`
  - semua app: `all`
- `--name` (wajib): nama feature (disarankan kebab-case)
- `--dry-run` (opsional): preview file tanpa menulis ke disk

Contoh:

```bash
pnpm feature:generate --app web --name orders --dry-run
pnpm feature:generate --app admin,platform --name reports
pnpm feature:generate --app all --name notifications
```

## Output yang Dibuat

Untuk feature `<name>` di app `<app>`, file yang dibuat:

- `apps/<app>/src/features/<name>/types/<name>-summary.ts`
- `apps/<app>/src/features/<name>/api/get-<name>-summary.ts`
- `apps/<app>/src/features/<name>/components/<name>-summary-card.tsx`
- `apps/<app>/src/features/<name>/index.ts`
- `apps/<app>/src/routes/<name>/index.tsx`

Selain itu, script juga mengupdate:

- `apps/<app>/src/routes/playground/index.tsx`

Update ini mencakup:

- menambahkan import `Link` dari `@tanstack/react-router` bila perlu
- menyisipkan tombol/link menuju route feature baru

## Aturan & Validasi

- Script gagal jika `--app` atau `--name` tidak diisi.
- Script gagal jika target app tidak valid.
- Script gagal jika ada file output yang sudah ada (untuk mencegah overwrite).
- Script gagal jika file `playground/index.tsx` tidak ditemukan.
- Script tidak menulis file saat mode `--dry-run`.

## Konvensi Nama Feature

Nama feature dinormalisasi menjadi:

- lowercase
- karakter non `a-z`, `0-9`, `-` akan diganti `-`
- strip beruntun dirapikan menjadi satu
- strip di awal/akhir dihapus

Contoh:

- `User Profile` → `user-profile`
- `report__daily` → `report-daily`

## Rekomendasi Workflow

1. Jalankan `--dry-run` dulu.
2. Jalankan generate tanpa `--dry-run`.
3. Cek hasil route di `playground`.
4. Jalankan lint:

```bash
pnpm lint
```
