# === Build Stage ====
FROM node:20-alpine AS builder

WORKDIR /app

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

RUN corepack enable

COPY pnpm-lock.yaml package.json pnpm-workspace.yaml ./
COPY apps/platform/package.json apps/platform/
COPY packages ./packages

RUN pnpm install --frozen-lockfile

COPY apps/platform ./apps/platform
RUN pnpm --filter platform build

# === Run Stage ====
FROM node:20-alpine AS runner

WORKDIR /app

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

RUN corepack enable

COPY pnpm-lock.yaml package.json pnpm-workspace.yaml ./
COPY apps/platform/package.json apps/platform/
COPY packages ./packages

RUN pnpm install --frozen-lockfile

COPY --from=builder /app/apps/platform/dist ./apps/platform/dist

EXPOSE 3000

CMD ["pnpm", "--filter", "platform", "preview", "--host", "0.0.0.0", "--port", "3000"]
