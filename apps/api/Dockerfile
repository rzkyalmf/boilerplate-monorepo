# === Base Image ===
FROM node:20-alpine AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable && corepack prepare pnpm@10.20.0 --activate
WORKDIR /app

# === Build Stage ===
FROM base AS builder

# Install system dependencies needed for Prisma/OpenSSL
RUN apk add --no-cache openssl

# Copy seluruh file project
COPY . .

# Install dependencies (termasuk workspace dependencies)
RUN pnpm install --frozen-lockfile

# Generate Prisma Client
WORKDIR /app/apps/api
RUN pnpm run db:generate

# Build aplikasi
RUN pnpm run build

# === Run Stage ===
FROM base AS runner

# Install system dependencies needed for Prisma/OpenSSL
RUN apk add --no-cache openssl

WORKDIR /app

# Copy seluruh file dari builder (termasuk node_modules dan hasil build)
COPY --from=builder /app .

WORKDIR /app/apps/api

# Expose port 8000
EXPOSE 8000

# Jalankan server
CMD ["node", "dist/src/main.js"]
