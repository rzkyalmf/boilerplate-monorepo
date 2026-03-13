# === Build Stage ====
FROM node:20-alpine AS builder

WORKDIR /app

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

RUN corepack enable

COPY pnpm-lock.yaml package.json pnpm-workspace.yaml ./
COPY apps/web/package.json apps/web/
COPY packages ./packages

RUN pnpm install --frozen-lockfile

COPY apps/web ./apps/web
RUN pnpm --filter web build

# === Run Stage ====
FROM node:20-alpine AS runner

WORKDIR /app

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

RUN corepack enable

COPY pnpm-lock.yaml package.json pnpm-workspace.yaml ./
COPY apps/web/package.json apps/web/
COPY packages ./packages

RUN pnpm install --frozen-lockfile

COPY --from=builder /app/apps/web/dist ./apps/web/dist

EXPOSE 3001

CMD ["pnpm", "--filter", "web", "preview", "--host", "0.0.0.0", "--port", "3001"]
