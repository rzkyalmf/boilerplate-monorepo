# API Onboarding Quickstart

Lihat prompt/template standar AI di `apps/api/AI_PROMPT_PLAYBOOK.md`.

```bash
pnpm install
pnpm --filter api db:generate
pnpm --filter api db:migrate
pnpm api:seed:generate
pnpm --filter api db:seed
pnpm api:seed:generate -- --model User
pnpm api:seed:generate -- --model User --count 20
pnpm api:seed:run-once -- --model User --count 20 --cleanup
pnpm api:dev
pnpm api:module:generate --name users --style module-prisma --prisma-model User --dry-run
pnpm api:module:generate --name users --style module-prisma --prisma-model User
pnpm lint
pnpm --filter api test
pnpm --filter api --filter web --filter platform --filter admin run build
```
