# === Build Stage ====
FROM node:20-alpine AS builder

WORKDIR /app

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

RUN corepack enable

COPY pnpm-lock.yaml package.json pnpm-workspace.yaml ./
COPY apps/admin/package.json apps/admin/
COPY packages ./packages

RUN pnpm install --frozen-lockfile

COPY apps/admin ./apps/admin
RUN pnpm --filter admin build

# === Run Stage ====
FROM node:20-alpine AS runner

WORKDIR /app

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

RUN corepack enable

COPY pnpm-lock.yaml package.json pnpm-workspace.yaml ./
COPY apps/admin/package.json apps/admin/
COPY packages ./packages

RUN pnpm install --frozen-lockfile

COPY --from=builder /app/apps/admin/dist ./apps/admin/dist

EXPOSE 3003

CMD ["pnpm", "--filter", "admin", "preview", "--host", "0.0.0.0", "--port", "3003"]
