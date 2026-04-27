# API Dev Cheatsheet

Command cepat harian untuk `apps/api`.
Versi onboarding super ringkas: `apps/api/ONBOARDING_QUICKSTART.md`.
Prompt standar AI tim: `apps/api/AI_PROMPT_PLAYBOOK.md`.

## Generate Module

```bash
pnpm api:module:generate --name users --style module --dry-run
pnpm api:module:generate --name users --style module
```

```bash
pnpm api:module:generate --name users --style module-prisma --prisma-model User --dry-run
pnpm api:module:generate --name users --style module-prisma --prisma-model User
```

## Jalankan API

```bash
pnpm api:dev
```

## Seed Data

```bash
pnpm api:seed:generate
pnpm api:seed:generate -- --model User
pnpm api:seed:generate -- --model User --count 20
pnpm --filter api db:seed
pnpm api:seed:run-once -- --model User --count 20 --cleanup
```

## Validasi Sebelum Merge

```bash
pnpm lint
pnpm --filter api test
pnpm --filter api --filter web --filter platform --filter admin run build
```

Jika format belum sesuai:

```bash
pnpm lint:fix
```

## Rule Cepat

- Default untuk fitur database: `module-prisma`.
- `module` dipakai untuk prototyping/non-DB flow.
- `tests` dipakai untuk unit test logic; seed dipakai untuk uji manual/integrasi berbasis DB.
- Setelah ada perubahan model Prisma, jalankan ulang `pnpm api:seed:generate`.
- Jika hanya model baru yang ingin disiapkan, pakai `--model NamaModel`.
- Jumlah data per model diatur pakai `--count`, default `1`.
- Untuk workflow sekali pakai tanpa menyimpan perubahan file seed, pakai `api:seed:run-once -- --cleanup`.
- Jangan buat folder helper baru sembarangan.
- Helper domain: `src/application/helpers/*`.
- Helper generic lintas layer: `src/shared/helpers/*`.
- Selalu dry-run dulu sebelum generate nyata.
