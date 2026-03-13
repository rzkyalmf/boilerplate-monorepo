# === Build Stage ===
FROM node:20-alpine AS builder

WORKDIR /app

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

RUN corepack enable

COPY pnpm-lock.yaml package.json pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/
COPY packages ./packages

RUN pnpm install --frozen-lockfile

COPY apps/api ./apps/api

RUN pnpm --filter api db:generate
RUN pnpm --filter api build

# === Run Stage ===
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV="production"
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

RUN corepack enable

COPY pnpm-lock.yaml package.json pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/
COPY packages ./packages
COPY --from=builder /pnpm/store /pnpm/store
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/apps/api/dist ./apps/api/dist
COPY --from=builder /app/apps/api/prisma ./apps/api/prisma

RUN apk add --no-cache openssl

EXPOSE 8000

CMD ["pnpm", "--filter", "api", "start"]
