# === Base Image ===
FROM node:20-alpine AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable && corepack prepare pnpm@10.20.0 --activate
WORKDIR /app

# === Build Stage ===
FROM base AS builder

# Copy seluruh file project
COPY . .

# Install dependencies (termasuk workspace dependencies)
# Gunakan --no-frozen-lockfile karena pnpm-lock.yaml mungkin belum sinkron setelah penghapusan paket
RUN pnpm install --no-frozen-lockfile

# Build args
ARG VITE_API_EDEN_URL
ENV VITE_API_EDEN_URL=$VITE_API_EDEN_URL

# Build aplikasi
WORKDIR /app/apps/platform
RUN pnpm run build

# === Run Stage ===
FROM base AS runner
WORKDIR /app

# Copy seluruh file dari builder (termasuk node_modules dan hasil build)
COPY --from=builder /app .

WORKDIR /app/apps/platform

# Expose port 3000
EXPOSE 3000

# Jalankan preview dengan host flag dan port yang benar
CMD ["pnpm", "run", "preview", "--", "--port", "3000", "--host"]
