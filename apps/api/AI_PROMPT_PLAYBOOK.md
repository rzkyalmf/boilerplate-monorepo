# API AI Prompt Playbook

Panduan ini untuk menyamakan cara tim memberi instruksi ke AI saat membuat model Prisma, migrasi, seed data, dan generate module API.

## Prinsip Naming

- Nama model Prisma: PascalCase singular, contoh `User`.
- Nama module route API: kebab/plural, contoh `users`.
- Saat minta AI, selalu sebut model dan field secara eksplisit.

## Prompt Standar (Template)

```text
Di apps/api, lakukan langkah ini berurutan:
1) Tambahkan/ubah model Prisma <ModelName> di apps/api/prisma/schema.prisma dengan field:
   - <field_1>: <type + constraint>
   - <field_2>: <type + constraint>
   - ...
2) Buat migration baru dan apply ke database dev.
3) Regenerate Prisma client.
4) Generate seed khusus model <ModelName> sebanyak <N> data.
5) Jalankan seed ke database.
6) Generate module API dengan style module-prisma untuk model <ModelName> (dry-run dulu, lalu eksekusi).
7) Jalankan lint, test API, dan build. Laporkan hasil command.
```

## Contoh Prompt Siap Pakai (User)

```text
Di apps/api, lakukan langkah ini berurutan:
1) Tambahkan model Prisma User di apps/api/prisma/schema.prisma dengan field:
   - id String @id @default(uuid())
   - name String
   - email String @unique
   - createdAt DateTime @default(now())
   - updatedAt DateTime @updatedAt
2) Buat migration bernama add-user-model lalu apply ke database dev.
3) Regenerate Prisma client.
4) Generate seed khusus model User sebanyak 20 data.
5) Jalankan seed ke database.
6) Generate module API users dengan style module-prisma untuk model User (dry-run dulu, lalu eksekusi).
7) Jalankan lint, test API, dan build. Laporkan hasil command.
```

## Command Standar (Eksekusi Manual)

```bash
pnpm --filter api db:migrate --name add-user-model
pnpm --filter api db:generate
pnpm api:seed:generate -- --model User --count 20
pnpm --filter api db:seed
pnpm api:module:generate --name users --style module-prisma --prisma-model User --dry-run
pnpm api:module:generate --name users --style module-prisma --prisma-model User
pnpm lint
pnpm --filter api test
pnpm --filter api --filter web --filter platform --filter admin run build
```

## Variasi Workflow Seed

- Semua model, 20 data per model:
  - `pnpm api:seed:generate -- --count 20`
- Satu model saja:
  - `pnpm api:seed:generate -- --model User --count 20`
- Sekali pakai dan cleanup file seed:
  - `pnpm api:seed:run-once -- --model User --count 20 --cleanup`

## Checklist Input ke AI

- Sebut nama model Prisma yang tepat, contoh `User`.
- Sebut field, type, constraint, dan relasi yang dibutuhkan.
- Sebut nama migration yang diinginkan.
- Sebut jumlah data seed (`--count`) dan target model (`--model`) bila spesifik.
- Minta output akhir berisi hasil lint, test, dan build.
